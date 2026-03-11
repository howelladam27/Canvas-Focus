import { useQuery } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import { CanvasCourse, CanvasAssignment, AppSettings } from '@/lib/canvas-types';
import { subDays, addDays } from 'date-fns';

// Helper to build CORS proxy URL with token as query parameter
// Using allorigins.win as a reliable CORS proxy
const proxyUrl = (url: string, token: string) => {
  const sep = url.includes('?') ? '&' : '?';
  const fullUrl = `${url}${sep}access_token=${encodeURIComponent(token)}`;
  return `https://api.allorigins.win/raw?url=${encodeURIComponent(fullUrl)}`;
};

// Helper to fetch all paginated results from Canvas API
const fetchAllPages = async (baseUrl: string, token: string): Promise<any[]> => {
  const allResults: any[] = [];
  let url: string | null = baseUrl;
  let pageNum = 1;

  while (url) {
    const proxyedUrl = proxyUrl(url, token);
    const res = await fetch(proxyedUrl);

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Canvas API error: ${res.status} ${res.statusText}. ${errText}`);
    }

    const data = await res.json();
    if (Array.isArray(data)) {
      allResults.push(...data);
    }

    // Check for pagination in Link header
    const linkHeader = res.headers.get('Link');
    url = null;

    if (linkHeader) {
      const links = linkHeader.split(',');
      for (const link of links) {
        if (link.includes('rel="next"')) {
          const match = link.match(/<([^>]+)>/);
          if (match) {
            url = match[1];
          }
        }
      }
    }

    pageNum++;
  }

  return allResults;
};

export function useCanvasCourses(settings: AppSettings | null) {
  return useQuery({
    queryKey: ['canvas-courses', settings?.baseUrl],
    queryFn: async (): Promise<CanvasCourse[]> => {
      if (!settings) throw new Error('No settings configured');
      
      const url = `${settings.baseUrl}/api/v1/courses?enrollment_state=active&per_page=100`;
      
      console.log('Fetching all courses (with pagination)');
      
      const data = await fetchAllPages(url, settings.token);
      
      console.log('Courses fetched successfully:', data.length, 'courses');
      
      // Filter out courses that are just access-restricted shells
      return data.filter((c: any) => c.name && c.id);
    },
    enabled: !!settings,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 2,
  });
}

export function refreshCanvasData() {
  queryClient.invalidateQueries({ queryKey: ['canvas-courses'] });
  queryClient.invalidateQueries({ queryKey: ['canvas-assignments'] });
}

export function useCanvasAssignments(settings: AppSettings | null, courses: CanvasCourse[] | undefined) {
  return useQuery({
    queryKey: ['canvas-assignments', settings?.baseUrl, courses?.map(c => c.id).join(',')],
    queryFn: async (): Promise<{ missing: CanvasAssignment[], upcoming: CanvasAssignment[] }> => {
      if (!settings || !courses || courses.length === 0) {
        return { missing: [], upcoming: [] };
      }

      const allAssignments: CanvasAssignment[] = [];
      const now = new Date();
      const fourteenDaysAgo = subDays(now, 14);
      const sevenDaysFuture = addDays(now, 7);

      console.log(`Fetching assignments for ${courses.length} courses (with pagination)`);

      // Fetch assignments for all courses concurrently
      const promises = courses.map(async (course) => {
        try {
          const url = `${settings.baseUrl}/api/v1/courses/${course.id}/assignments?include[]=submission&per_page=100`;
          
          console.log(`Fetching all assignments for course ${course.id}: ${course.name}`);
          
          const data: CanvasAssignment[] = await fetchAllPages(url, settings.token);
          console.log(`Got ${data.length} total assignments for course ${course.id}`);
          
          // Inject course_id just in case it's missing from the raw assignment object
          return data.map(a => ({ ...a, course_id: course.id }));
        } catch (e) {
          console.error(`Failed to fetch assignments for course ${course.id}`, e);
          return [];
        }
      });

      const results = await Promise.all(promises);
      results.forEach(courseAssignments => {
        if (Array.isArray(courseAssignments)) {
          allAssignments.push(...courseAssignments);
        }
      });

      const missing: CanvasAssignment[] = [];
      const upcoming: CanvasAssignment[] = [];

      allAssignments.forEach(assignment => {
        if (!assignment.due_at) return;
        
        const dueAt = new Date(assignment.due_at);
        const sub = assignment.submission;

        // Process Missing
        // Last 14 days and before now
        if (dueAt >= fourteenDaysAgo && dueAt < now) {
          // Any score > 0 overrides everything else
          if (sub && sub.score !== null && sub.score > 0) {
            // Not missing
          } else {
            const isMarkedMissing = sub?.missing === true;
            const isUnsubmitted = sub?.workflow_state === 'unsubmitted';
            const isZeroScore = sub?.score === 0;

            if (isMarkedMissing || isUnsubmitted || isZeroScore) {
              missing.push(assignment);
            }
          }
        }

        // Process Upcoming
        // Now until 7 days in future
        if (dueAt >= now && dueAt <= sevenDaysFuture) {
          if (sub?.workflow_state === 'unsubmitted') {
            upcoming.push(assignment);
          }
        }
      });

      // Sort both by due date ascending
      missing.sort((a, b) => new Date(a.due_at!).getTime() - new Date(b.due_at!).getTime());
      upcoming.sort((a, b) => new Date(a.due_at!).getTime() - new Date(b.due_at!).getTime());

      return { missing, upcoming };
    },
    enabled: !!settings && !!courses && courses.length > 0,
    staleTime: 1000 * 60 * 2, // 2 minutes
    retry: 2,
  });
}
