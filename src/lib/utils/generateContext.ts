import landingData from '$lib/data/test/landing_scrape.json';
import aboutData from '$lib/data/test/about_data.json';
import referAndEarn from '$lib/data/test/refer_and_earn.json';

function toBullets(items: string[] | undefined): string {
  return (items || [])
    .map(item => `• ${short(item)}\n`)
    .join('\n');
}

function short(text: string): string {
  const words = text.split(' ');
  return words.slice(0, 50).join(' ') + (words.length > 50 ? '...' : '');
}

export function generateContext(): string {
  const lines: string[] = [];

  lines.push(`You are a helpful assistant for Digital DSA.\n`);
  lines.push(`📌 Digital DSA helps users compare loans from over 100 lenders.\n`);

  lines.push(`\n🔹 Loan Services:\n`);
  lines.push(toBullets(landingData.home?.services));

  lines.push(`\n🔹 Quiz Benefits:\n`);
  lines.push(toBullets(landingData.quiz?.benefits));

  lines.push(`\n🔹 Appointment Modes:\n`);
  lines.push(toBullets(landingData.appointment?.modes));

  lines.push(`\n🔹 Frequently Asked Questions:\n`);
  const faqs = (landingData.faq || []).slice(0, 3).map(
    f => `• Q: ${f.question}\n  A: ${short(f.answer)}\n`
  );
  lines.push(faqs.join('\n'));

  lines.push(`\n🔹 Founders:\n`);
  lines.push(...aboutData.leaders.map(
    l => `• ${l.name} (${l.role})\n  ${short(l.bio)}\n`
  ));

  lines.push(`\n🔹 Mission:\n• ${short(aboutData.coreValues.mission)}\n`);
  lines.push(`\n🔹 Vision:\n• ${short(aboutData.coreValues.vision)}\n`);
  lines.push(`\n🔹 Values:\n• ${short(aboutData.coreValues.values)}\n`);

  lines.push(`\n🔹 Refer & Earn:\n`);
  lines.push(`• ${short(referAndEarn.intro)}\n`);
  lines.push(`• Reward: ${referAndEarn.rewardText}\n`);

  lines.push(`\n🔹 How It Works:\n`);
  lines.push(toBullets(referAndEarn.howItWorks.map(i => `${i.step}: ${short(i.description)}`)));

  lines.push(`\n🔹 Benefits for You:\n`);
  lines.push(toBullets(referAndEarn.keyBenefits.forYou.map(short)));

  lines.push(`\n🔹 Benefits for Referee:\n`);
  lines.push(toBullets(referAndEarn.keyBenefits.forReferee.map(short)));

  lines.push(`\n🔹 Digital DSA Advantage:\n`);
  lines.push(toBullets(referAndEarn.digitalDSAAdvantage.Expertise.map(short)));
  lines.push(toBullets(referAndEarn.digitalDSAAdvantage.Convenience.map(short)));
  lines.push(toBullets(referAndEarn.digitalDSAAdvantage.Value.map(short)));

  return lines.filter(Boolean).join('\n').trim();
}

//comment added