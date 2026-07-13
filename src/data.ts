import { Event, Task, Notification } from './types';

export const mockEvents: Event[] = [
  {
    id: 'e1',
    title: 'Central Ward Town Hall',
    type: 'Town Hall',
    date: '2026-07-15T10:00:00Z',
    location: 'Community Center, District 4',
    rsvp: true,
  },
  {
    id: 'e2',
    title: 'Weekend Door-to-Door Drive',
    type: 'Door-to-Door',
    date: '2026-07-18T08:00:00Z',
    location: 'Northside Neighborhoods',
    rsvp: false,
  },
  {
    id: 'e3',
    title: 'Pre-Election Rally',
    type: 'Rally',
    date: '2026-07-22T14:00:00Z',
    location: 'City Square Park',
    rsvp: false,
  },
];

export const mockTasks: Task[] = [
  {
    id: 't1',
    title: 'Distribute Campaign Flyers',
    description: 'Hand out informative flyers at the central market area during peak hours.',
    type: 'Flyer Distribution',
    status: 'Pending',
    dueDate: '2026-07-14T17:00:00Z',
    assignedTo: 'All',
    assignedToType: 'All'
  },
  {
    id: 't2',
    title: 'Voter Education Survey',
    description: 'Collect feedback using the standard questionnaire from at least 20 households.',
    type: 'Data Collection',
    status: 'Completed',
    dueDate: '2026-07-12T17:00:00Z',
    assignedTo: 'All',
    assignedToType: 'All'
  },
];

export const mockNotifications: Notification[] = [
  {
    id: 'n1',
    title: 'Urgent: Schedule Change',
    message: 'The Town Hall meeting has been moved to 10:00 AM due to weather conditions.',
    date: '2026-07-13T08:30:00Z',
    read: false,
    type: 'Schedule',
  },
  {
    id: 'n2',
    title: 'Candidate Message',
    message: '"Thank you all for your hard work this week. Let\'s keep the momentum going!"',
    date: '2026-07-12T18:00:00Z',
    read: true,
    type: 'Message',
  },
];
