export type User = {
  id: string;
  fullName: string;
  phoneNumber: string;
  username: string;
  lga: string;
  ward: string;
  occupation: string;
  skills: string;
  interests: string;
  availability: string;
  digitalId: string;
  password?: string;
};

export type CampaignConfig = {
  candidateName: string;
  candidatePicture: string;
  partyLogo: string;
  adminPin: string;
  campaignSlogan: string;
  candidateMessage?: string;
};

export type Event = {
  id: string;
  title: string;
  type: 'Rally' | 'Town Hall' | 'Door-to-Door' | 'Meeting';
  date: string;
  location: string;
  rsvp: boolean;
};

export type Task = {
  id: string;
  title: string;
  description: string;
  type: 'Flyer Distribution' | 'Sensitization' | 'Logistics' | 'Data Collection';
  status: 'Pending' | 'Completed';
  dueDate: string;
  assignedTo: string;
  assignedToType: 'All' | 'LGA' | 'Ward' | 'Skill';
};

export type Incident = {
  id: string;
  category: string;
  description: string;
  location: string;
  date: string;
  resolved?: boolean;
};

export type Notification = {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
  type: 'Emergency' | 'Schedule' | 'Media' | 'Message';
};
