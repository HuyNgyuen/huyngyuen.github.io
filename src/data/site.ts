export interface NavItem {
  label: string;
  href: string;
}

export interface SiteConfig {
  name: string;
  fullName: string;
  title: string;
  description: string;
  email: string;
  links: { github: string; linkedin: string };
  /** Path or URL to the current CV. Leave unset to hide every CV link. */
  cvUrl?: string;
  nav: NavItem[];
}

export const site: SiteConfig = {
  name: "Huy Nguyen",
  fullName: "Nguyễn Đỗ Huy",
  title: "Full-stack Developer",
  description:
    "Huy Nguyen is a full-stack developer in Ho Chi Minh City working in TypeScript and Flutter. Projects, research and notes.",
  email: "huyngyuen1308@gmail.com",
  links: {
    github: "https://github.com/HuyNgyuen",
    linkedin: "https://www.linkedin.com/in/huy-nguyen-977b15241/",
  },
  nav: [
    { label: "Work", href: "/about/#journey" },
    { label: "Projects", href: "/projects/" },
    { label: "Research", href: "/research/" },
    { label: "Notes", href: "/notes/" },
  ],
};

export function navItems(config: SiteConfig = site): NavItem[] {
  return config.cvUrl ? [...config.nav, { label: "CV", href: config.cvUrl }] : config.nav;
}
