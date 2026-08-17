/**
 * Sample terms copy for the assessment build.
 *
 * Written to be plausibly complete and long enough that the scroll-progress
 * affordance on the terms screen has something real to measure — it is not the
 * live Extroverts legal agreement.
 */

export type TermsSection = {
  heading: string;
  body: string[];
  bullets?: string[];
};

export const TERMS_SECTIONS: TermsSection[] = [
  {
    heading: "Who can use Extroverts",
    body: [
      "You must be at least 18 years old to create an account. We check your date of birth at signup and again if you are reported. Accounts belonging to under-18s are removed as soon as we find them, along with any events they created.",
      "One person, one account. Accounts are personal and cannot be sold, shared or transferred — including to a club, promoter or society.",
    ],
  },
  {
    heading: "Verifying your email and phone",
    body: [
      "We send a six-digit code to the email address you give us, and we will not activate your profile until you enter it. Codes expire after ten minutes and are limited to five attempts to keep someone else from claiming your address.",
      "Your phone number is used for event-day changes — a venue swap, a cancelled set, a host running late. We do not show it to other members and we do not use it for marketing.",
    ],
  },
  {
    heading: "Your campus and city",
    body: [
      "Choosing a state, city and college helps us show you events you can actually get to, and people you will plausibly run into again. You can change these later from your profile if you transfer or graduate.",
      "We show your college on your profile because it is a large part of how trust works on Extroverts. If you would rather keep it private, you can hide it — you will still see campus events, but hosts running college-only guest lists may not approve you.",
    ],
  },
  {
    heading: "House rules at events",
    body: [
      "Every event on Extroverts is hosted by a real member or a licensed venue. When you RSVP you are agreeing to behave like a guest, not an audience.",
    ],
    bullets: [
      "Show up if you say you will. Repeated no-shows cost you access to capped guest lists.",
      "Respect the host's limits on numbers, plus-ones, smoking, pets and photography.",
      "No means no — for dances, drinks, photos, lifts home and anything else.",
      "Do not bring anyone who is not on the guest list without asking the host first.",
      "Do not arrive intoxicated at a private residence.",
    ],
  },
  {
    heading: "Hosting an event",
    body: [
      "Hosts set the vibe and carry real responsibility. If you list an event, you confirm you have the right to use the space, that you will keep the guest count within what the space can safely hold, and that you will publish the exact address only to approved guests.",
      "You are responsible for complying with local rules on noise, alcohol service, and permitted occupancy. Extroverts is a listing and matching service; we are not a co-host, promoter or licensee of your event.",
    ],
  },
  {
    heading: "Safety, reporting and removals",
    body: [
      "Every event page has a report button, and every profile has a block button. Reports are read by a person, usually within a few hours, and we prioritise anything involving physical safety, harassment or a minor.",
      "We remove accounts for harassment, threats, hate speech, non-consensual photography, repeated no-shows and misrepresenting your age or identity. Serious incidents are referred to local authorities where the law requires it.",
      "Extroverts does not run background checks on members. Meeting strangers carries risk. Tell someone where you are going, arrange your own way home, and leave whenever you want to.",
    ],
  },
  {
    heading: "What we collect and why",
    body: [
      "We store your name, email, phone number, date of birth, pronouns, campus details and interests to build your profile and match you with events. We keep basic device and usage data to detect fraudulent accounts and to work out which features people use.",
      "We do not sell personal data. We share it with service providers who help us operate — email delivery, error reporting, hosting — under contracts limiting them to that purpose.",
      "You can export or delete everything from Settings. Deletion removes your profile immediately and clears backups within thirty days, except records we must keep for a safety or legal reason.",
    ],
  },
  {
    heading: "Content you post",
    body: [
      "You keep ownership of your photos, bio and event descriptions. You give us a licence to display them inside Extroverts so the product can function — showing your photo on a guest list, for instance.",
      "Do not post anything you do not have the right to share, and do not post other people's faces or contact details without their agreement.",
    ],
  },
  {
    heading: "Suspension and closing your account",
    body: [
      "You can delete your account at any time, for any reason, without contacting support.",
      "We may suspend or close an account that breaks these rules, that we believe is being used fraudulently, or that puts other members at risk. Where it is safe and lawful to do so, we tell you why and give you a route to appeal.",
    ],
  },
  {
    heading: "Changes and contact",
    body: [
      "If we change these terms in a way that materially affects you, we will tell you in the app and by email at least fourteen days before the change takes effect. Continuing to use Extroverts after that date means you accept the updated terms.",
      "Questions, appeals and data requests: hello@extroverts.app.",
    ],
  },
];
