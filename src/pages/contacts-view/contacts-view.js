import { useState } from "react";
import { toast } from "react-toastify";

import { useHttp } from "../../services/http.hooks";
import { API_URL } from "../../config/api";
import { useLanguage } from "../../context/LanguageContext";
import SeoHead from "../../components/seo-head/seo-head";
import SocialLinks from "../../components/social-links/social-links";
import "./contacts-view.scss";

const ContactsView = () => {
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { request } = useHttp();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await request(
        `${API_URL}/send-email`,
        "POST",
        JSON.stringify({ name, email, phone, message })
      );
      toast.success(res.message || t.contact.successToast);
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch (error) {
      toast.error(error.message || t.contact.errorToast);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="contacts-editorial">
      <SeoHead
        title={t.seo.contact.title}
        description={t.seo.contact.description}
        keywords={t.seo.contact.keywords}
      />

      <section className="contacts-editorial__hero">
        <div className="container">
          <span className="eyebrow">{t.contact.eyebrow}</span>
          <h1 className="serif-title contacts-editorial__title">
            {t.contact.title}
          </h1>
          <p className="contacts-editorial__subtitle">{t.contact.subtitle}</p>
        </div>
      </section>

      <section className="contacts-editorial__body">
        <div className="container contacts-editorial__grid">
          <aside className="contacts-card">
            <span className="eyebrow">{t.contact.cardEyebrow}</span>
            <h2 className="serif-title contacts-card__heading">
              {t.contact.cardHeading}
            </h2>

            <div className="contacts-card__items">
              <div className="contacts-card__row">
                <span className="contacts-card__label">
                  {t.contact.phoneLabel}
                </span>
                <a href="tel:+48517563983" className="contacts-card__value">
                  +48 517 563 983
                </a>
              </div>
              <div className="contacts-card__row">
                <span className="contacts-card__label">
                  {t.contact.emailLabel}
                </span>
                <a
                  href="mailto:zefirka.wiolet@gmail.com"
                  className="contacts-card__value"
                >
                  zefirka.wiolet@gmail.com
                </a>
              </div>
              <div className="contacts-card__row">
                <span className="contacts-card__label">
                  {t.contact.locationLabel}
                </span>
                <span className="contacts-card__value">
                  {t.contact.locationValue}
                </span>
              </div>
            </div>

            <div className="contacts-card__social">
              <span className="contacts-card__label">
                {t.contact.socialLabel}
              </span>
              <SocialLinks variant="light" />
            </div>
          </aside>

          <form className="contacts-form" onSubmit={handleSubmit}>
            <h2 className="serif-title contacts-form__heading">
              {t.contact.formHeading}
            </h2>
            <p className="contacts-form__hint">{t.contact.formHint}</p>

            <div className="contacts-form__row">
              <label className="contacts-form__field">
                <span>{t.contact.nameLabel}</span>
                <input
                  type="text"
                  placeholder={t.contact.namePlaceholder}
                  value={name}
                  required
                  onChange={(e) => setName(e.target.value)}
                />
              </label>

              <label className="contacts-form__field">
                <span>{t.contact.emailFieldLabel}</span>
                <input
                  type="email"
                  placeholder={t.contact.emailPlaceholder}
                  value={email}
                  required
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
            </div>

            <label className="contacts-form__field">
              <span>{t.contact.phoneFieldLabel}</span>
              <input
                type="tel"
                placeholder={t.contact.phonePlaceholder}
                value={phone}
                required
                onChange={(e) => setPhone(e.target.value)}
              />
            </label>

            <label className="contacts-form__field">
              <span>{t.contact.messageLabel}</span>
              <textarea
                rows="6"
                placeholder={t.contact.messagePlaceholder}
                value={message}
                required
                onChange={(e) => setMessage(e.target.value)}
              />
            </label>

            <button
              type="submit"
              className="btn-luxury"
              disabled={submitting}
            >
              {submitting ? t.contact.sending : t.contact.send}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};

export default ContactsView;
