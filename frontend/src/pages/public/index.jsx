import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import { Brand } from '../../components';
import art from './relief.webp';
const steps = [
  [
    'Offer or request',
    'List blankets, jackets or sweaters. If you need supplies, tell us what would help and where.',
  ],
  [
    'Check and reserve',
    'NGO staff count each donation in person before setting supplies aside for approved requests.',
  ],
  [
    'Verify delivery',
    'A volunteer reports the handoff. Staff confirm receipt before any item counts as delivered.',
  ],
];
export default function Landing() {
  return (
    <>
      <main>
        <section className="wrap hero">
          <div className="intro">
            <p className="kicker">
              <i />
              Community winter relief
            </p>
            <h1>
              Share warmth.
              <br />
              <em>See it arrive.</em>
            </h1>
            <p>
              Donate winter essentials or ask for help. Follow each blanket,
              jacket or sweater from collection to a delivery verified by local
              NGO staff.
            </p>
            <div className="ctas">
              <Link to="/register?role=DONOR" className="btn">
                Donate supplies <ArrowRight size={18} />
              </Link>
              <Link to="/register?role=RECIPIENT" className="btn secondary">
                Request assistance
              </Link>
            </div>
            <Link className="volLink" to="/login">
              Volunteer sign-in <ArrowUpRight size={16} />
            </Link>
          </div>
          <figure>
            <picture>
              <source media="(max-width: 620px)" srcSet="/relief-mobile.webp" />
              <img
                fetchPriority="high"
                width="1254"
                height="1254"
                src={art}
                alt="A volunteer handing folded blankets to a woman in the mountains"
              />
            </picture>
            <svg aria-hidden="true" viewBox="0 0 120 80" className="stitch">
              <path
                d="M8 54 Q60 4 110 38 M29 69 Q70 28 109 56"
                strokeWidth="5"
                strokeLinecap="round"
                stroke="#eca642"
                fill="none"
              />
            </svg>
          </figure>
        </section>
        <section id="how">
          <div className="wrap">
            <div className="sectiontitle">
              <h2>From offer to doorstep</h2>
              <p>How it works</p>
            </div>
            <ol>
              {steps.map(([name, desc], i) => (
                <li key={name}>
                  <span>0{i + 1}</span>
                  <h3>{name}</h3>
                  <p>{desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <section className="wrap help" id="help">
          <h2>Good to know</h2>
          <div>
            {[
              [
                'Can I ask for help without a phone?',
                'Yes. An authorized volunteer can submit a request with your consent. A short reference and a delivery location are enough. No identity document is needed.',
              ],
              [
                'What can I give?',
                'Clean blankets, sweaters and jackets in usable condition. Use a separate donation for each type and note a safe collection or drop-off point.',
              ],
              [
                'How do I volunteer?',
                'Contact the participating NGO directly to be verified. Once staff activate your volunteer profile, use Log in to see your deliveries.',
              ],
              [
                'Where can I get account help?',
                'For a forgotten password choose Log in, continue to Cognito and select Forgot your password. For delivery or account changes, speak to the NGO staff coordinating your collection.',
              ],
            ].map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <ChevronDown size={18} />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap">
          <Brand />
          <span>Connecting Kindness, Delivering Warmth.</span>
          <a href="#help">Help ↑</a>
        </div>
      </footer>
    </>
  );
}
