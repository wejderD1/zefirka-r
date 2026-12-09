import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFacebookF,
  faInstagram,
  faTiktok,
} from "@fortawesome/free-brands-svg-icons";
import "./social-links.scss";

function SocialLinks({ variant = "dark" }) {
  const links = [
    {
      name: "Facebook",
      icon: faFacebookF,
      url: "https://www.facebook.com/groups/748009266201827/",
    },
    {
      name: "Instagram",
      icon: faInstagram,
      url: "https://www.facebook.com/groups/748009266201827/",
    },
    {
      name: "TikTok",
      icon: faTiktok,
      url: "https://www.facebook.com/groups/748009266201827/",
    },
  ];

  return (
    <div className={`social-list social-list--${variant}`}>
      {links.map((item) => (
        <a
          key={item.name}
          href={item.url}
          className="social-list__item"
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.name}
          title={item.name}
        >
          <FontAwesomeIcon icon={item.icon} />
        </a>
      ))}
    </div>
  );
}

export default SocialLinks;
