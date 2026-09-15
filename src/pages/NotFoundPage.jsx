import { Link } from 'react-router-dom';
import { Card } from '../components/Ui';
import { buttonClass } from '../styles/tailwind';

export default function NotFoundPage() {
  return (
    <Card>
      <div className="px-5 py-[45px] text-center">
        <div className="mx-auto mb-[13px] grid h-[52px] w-[52px] place-items-center rounded-[15px] border border-[#263a59] bg-[#14223a] font-extrabold text-[#8b99ff]">404</div>
        <h3 className="mb-[7px] mt-0">Page not found</h3>
        <p className="mx-auto mb-[17px] mt-0 max-w-[500px] text-[12px] text-[#8fa0b8]">The page you requested does not exist.</p>
        <Link className={buttonClass('primary')} to="/">Return to dashboard</Link>
      </div>
    </Card>
  );
}
