import { BriefcaseBusiness } from 'lucide-react';
import RecordPage from '../components/RecordPage.jsx';

export const positionResource = {
  id: 'positions', title: 'Positions', singularTitle: 'Position', icon: BriefcaseBusiness,
  key: 'position_id', nameKey: 'title',
  fields: [
    ['title', 'Job title', 'text', true],
    ['job_level', 'Job level', 'text', true],
    ['min_salary', 'Minimum salary (₹)', 'number', true],
    ['max_salary', 'Maximum salary (₹)', 'number', true]
  ],
  columns: [['Job title', 'title'], ['Level', 'job_level'], ['Minimum salary', 'min_salary'], ['Maximum salary', 'max_salary']]
};

export default function PositionsPage(props) {
  return <RecordPage {...props} resource={positionResource} />;
}
