import { Star } from 'lucide-react';
import RecordPage from '../components/RecordPage.jsx';

export const reviewResource = {
  id: 'reviews', title: 'Performance reviews', singularTitle: 'Performance review', icon: Star,
  key: 'review_id', nameKey: 'employee_name',
  fields: [
    ['emp_id', 'Employee', 'lookupEmp', true],
    ['reviewer_id', 'Reviewer', 'lookupEmp', true],
    ['review_date', 'Review date', 'date', true],
    ['rating', 'Rating (1–5)', 'number', true],
    ['comments', 'Comments', 'textarea']
  ],
  columns: [['Employee', 'employee_name'], ['Reviewer', 'reviewer_name'], ['Review date', 'review_date'], ['Rating', 'rating'], ['Comments', 'comments']]
};

export default function PerformancePage(props) {
  return <RecordPage {...props} resource={reviewResource} />;
}
