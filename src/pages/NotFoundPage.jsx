import { Link } from 'react-router-dom';
import { Card } from '../components/Ui';
export default function NotFoundPage(){return <Card><div className="empty-state"><div className="empty-icon">404</div><h3>Page not found</h3><p>The page you requested does not exist.</p><Link className="btn btn-primary" to="/">Return to dashboard</Link></div></Card>}
