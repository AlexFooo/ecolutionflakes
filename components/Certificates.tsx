import { asset } from '@/lib/content-client';

type Cert = { name: string; description: string; image: string; imageWidth?: number; file: string };

export default function Certificates({ quote, openLabel, items }: { quote: string; openLabel: string; items: Cert[] }) {
  return (
    <div className="container">
      <p className="quote">{quote}</p>
      <div className="row">
        <div className="col-12">
          {items.map((c, i) => (
            <div key={c.name}>
              <table className="cert-table">
                <tbody>
                  <tr>
                    <td>
                      <a href={asset(c.file)} target="_blank" rel="noopener">
                        <img width={c.imageWidth || 145} src={asset(c.image)} alt={c.name} />
                      </a>
                    </td>
                    <td>
                      <b>{c.name}</b> {c.description}{' '}
                      <a href={asset(c.file)} target="_blank" rel="noopener">
                        {openLabel}
                      </a>
                    </td>
                  </tr>
                </tbody>
              </table>
              {i > 0 && <br />}
              <hr />
            </div>
          ))}
        </div>
        <br />
        <br />
        <br />
      </div>
    </div>
  );
}
