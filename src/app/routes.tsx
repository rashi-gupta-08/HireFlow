import { createBrowserRouter } from "react-router";
import { Login } from "./pages/Login";
import { CandidateRoom } from "./pages/CandidateRoom";
import { InterviewerDashboard } from "./pages/InterviewerDashboard";
import { AdminDashboard } from "./pages/AdminDashboard";
import { NotFound } from "./pages/NotFound";
import { ScheduleInterview } from "./pages/ScheduleInterview";
import { InterviewRoom } from "./pages/InterviewRoom";
import { Scorecard } from "./pages/Scorecard";
import { Candidates } from "./pages/Candidates";
import { Interviewers } from "./pages/Interviewers";
import { Settings } from "./pages/Settings";
import { AdminAnalytics } from "./pages/AdminAnalytics";
import { AdminReports } from "./pages/AdminReports";
import { InterviewerAnalytics } from "./pages/InterviewerAnalytics";
import { CandidateSchedule } from "./pages/CandidateSchedule";
import { CandidateFeedback } from "./pages/CandidateFeedback";
import { CandidateRatings } from "./pages/CandidateRatings";

export const router = createBrowserRouter([
  { path: "/",                       Component: Login                },
  { path: "/interview-room",         Component: CandidateRoom        },
  { path: "/interviewer-dashboard",  Component: InterviewerDashboard },
  { path: "/admin-dashboard",        Component: AdminDashboard       },
  { path: "/schedule",               Component: ScheduleInterview    },
  { path: "/room",                   Component: InterviewRoom        },
  { path: "/scorecard",              Component: Scorecard            },
  { path: "/candidates",             Component: Candidates           },
  { path: "/interviewers",           Component: Interviewers         },
  { path: "/settings",               Component: Settings             },
  { path: "/analytics",              Component: AdminAnalytics       },
  { path: "/reports",                Component: AdminReports         },
  { path: "/interviewer-analytics",  Component: InterviewerAnalytics },
  { path: "/candidate-schedule",     Component: CandidateSchedule    },
  { path: "/candidate-feedback",     Component: CandidateFeedback    },
  { path: "/candidate-ratings",      Component: CandidateRatings     },
  { path: "*",                       Component: NotFound             },
]);