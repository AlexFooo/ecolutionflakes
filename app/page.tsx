import type { Metadata } from 'next';
import Slider from '@/components/Slider';
import ContactForm from '@/components/ContactForm';
import YandexMap from '@/components/YandexMap';
import Html from '@/components/Html';
import { asset, getPage, getSettings, md } from '@/lib/content';

const page = getPage('home');

export const metadata: Metadata = { title: page.seoTitle, description: page.seoDescription };

type Step = { text: string };
type Industry = { title: string; image: string; big: boolean };

export default function HomePage() {
  const settings = getSettings();
  const steps: Step[] = page.steps;
  // Desktop layout: odd steps on top row, even steps under the image (as in the original)
  const top = steps.map((s, i) => ({ ...s, n: i + 1 })).filter((s) => s.n % 2 === 1);
  const bottom = steps.map((s, i) => ({ ...s, n: i + 1 })).filter((s) => s.n % 2 === 0);

  return (
    <>
      <Slider slides={page.slides} />

      <div className="container main_one">
        <h1>{page.title}</h1>
        <div className="row">
          <div className="col-md-4 image-wr">
            <div className="petal">
              <img src={asset(page.introImage)} alt={page.title} />
            </div>
          </div>
          <Html className="col-md-8 " html={md(page.intro)} />
        </div>
        <br />
        <br />
      </div>

      <div className="container">
        <br />
        <p className="quote">{page.quote}</p>
        <br />
      </div>

      <div className="container-fluid frey-chapter">
        <div className="container">
          <div className="row">
            {top.map((s) => (
              <div className="col-md-4 wnum" key={s.n}>
                {s.n}. {s.text}
              </div>
            ))}
          </div>
          <img src={asset(page.stepsImage)} className="bigimg" alt="" />
          <div className="row">
            {bottom.map((s) => (
              <div className="col-md-4 wnum right" key={s.n}>
                {s.n}. {s.text}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container-fluid frey-chapter mobile-frey">
        <div className="container">
          <div className="row">
            {steps.map((s, i) => (
              <div className={`col-md-4 wnum${i % 2 ? ' right' : ''}`} key={i}>
                {i + 1}. {s.text}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container">
        <h2 className="line">{page.industriesTitle}</h2>
        <div className="row line-prod">
          {(page.industries as Industry[]).map((it) => (
            <div className={`elem${it.big ? ' big' : ''}`} key={it.title}>
              <div className="img-box">
                <img src={asset(it.image)} alt={it.title} />
              </div>
              {/* As on the original: large tiles plain, small tiles bold */}
              {it.big ? (
                <span style={{ color: '#007236' }}>{it.title}</span>
              ) : (
                <b>
                  <span style={{ color: '#007236' }}>{it.title}</span>
                </b>
              )}
            </div>
          ))}
        </div>
        <br />
        <hr />
      </div>

      <div className="container wth-map">
        <h2>{page.deliveryTitle}</h2>
        <p className="quote">{page.deliveryText}</p>
        <img src={asset(page.deliveryImage)} alt={page.deliveryTitle} />
      </div>

      <ContactForm form={settings.form} />
      <YandexMap src={settings.yandexMapSrc} />
    </>
  );
}
