import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="mt-24 text-center">
      <h2 className="text-4xl font-bold">404</h2>
      <p className="mb-4 text-slate-500">Page not found</p>
      <Link to="/" className="text-indigo-600">Go home</Link>
    </div>
  );
}
