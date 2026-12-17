import {
  ArrowRight,
  PackageOpen,
  Truck,
  ClipboardCheck,
  Snowflake,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import art from './winter.svg';
const steps = [
  [
    PackageOpen,
    'Share winter essentials',
    'Offer blankets, jackets or sweaters in good condition.',
  ],
  [
    ClipboardCheck,
    'Verify and allocate',
    'The NGO checks each donation and reserves items for approved requests.',
  ],
  [
    Truck,
    'Deliver with care',
    'Volunteers deliver the supplies, and the NGO confirms receipt.',
  ],
];
export default function Landing() {
  return (
    <main>
      <section className="wrap hero">
        <div>
          <p className="eyebrow">
            <Snowflake size={17} /> Winter relief network
          </p>
          <h1>
            Connecting kindness,
            <br />
            <em>delivering warmth.</em>
          </h1>
          <p className="intro">
            Give winter essentials or request support. We bring donors,
            volunteers and local aid workers together to help families stay
            warm.
          </p>
          <div className="flex gap-3 flex-wrap">
            <Link to="/register" className="btn">
              Donate supplies <ArrowRight size={18} />
            </Link>
            <Link to="/register" className="btn secondary">
              Request support
            </Link>
          </div>
        </div>
        <img
          src={art}
          alt="A box of warm clothes in a snowy mountain village"
        />
      </section>
      <section id="how">
        <div className="wrap">
          <h2>How it works</h2>
          <div className="grid gap-8 md:grid-cols-3">
            {steps.map(([Icon, title, description], i) => (
              <article key={title}>
                <div className="flex items-center gap-4">
                  <span>
                    <Icon size={26} />
                  </span>
                  <small>0{i + 1}</small>
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
