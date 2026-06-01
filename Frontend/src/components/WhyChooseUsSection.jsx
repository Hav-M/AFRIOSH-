import { SectionHeader } from './ui/SectionHeader.jsx'
import { assets } from '../constants/figmaAssets.js'

const cards = [
  {
    title: 'Local Expertise',
    variant: 'dark',
    items: [
      {
        heading: 'Cultural Understanding',
        body: 'Our deep understanding of the Ethiopian work culture, language, and business practices allows us to create tailored training programs that resonate with local employees and management.',
      },
      {
        heading: 'Regulatory Knowledge',
        body: "We possess comprehensive knowledge of Ethiopia's occupational health and safety laws and regulations, ensuring our clients remain compliant while optimizing their safety practices.",
      },
    ],
  },
  {
    title: 'Specialized Training Programs',
    variant: 'light',
    items: [
      {
        heading: 'Industry-Specific Focus',
        body: 'We offer specialized training tailored to specific sectors such as construction, agriculture, healthcare, and manufacturing, addressing the unique challenges and regulations each industry faces in Ethiopia.',
      },
      {
        heading: 'Traditional Practices Integration',
        body: 'We incorporate local customs and traditional practices into our training programs, making safety training more relatable and effective for Ethiopian workers.',
      },
    ],
  },
  {
    title: 'Community Commitment',
    variant: 'dark',
    items: [
      {
        heading: 'Social Responsibility',
        body: 'We are committed to improving community health and safety standards. A portion of our proceeds goes to local health initiatives and programs that support vulnerable populations.',
      },
      {
        heading: 'Community Engagement',
        body: 'We actively engage with local organizations and communities, fostering a culture of safety that extends beyond the workplace and into the community.',
      },
    ],
  },
  {
    title: 'Innovative Solutions',
    variant: 'light',
    items: [
      {
        heading: 'Technology Utilization',
        body: 'We leverage technology in our training methods, offering online courses and mobile-friendly resources that accommodate varying levels of digital access among our clients.',
      },
      {
        heading: 'Customized Assessment Tools',
        body: "We provide unique assessment tools to identify specific hazards within a client's operations, allowing for a more targeted approach to safety management.",
      },
    ],
  },
  {
    title: 'Experienced Team',
    variant: 'dark',
    items: [
      {
        heading: 'Qualified Professionals',
        body: 'Our team consists of certified health and safety professionals with significant experience in diverse industries, able to provide practical insights and solutions based on real-world scenarios faced in Ethiopia.',
      },
      {
        heading: 'Multilingual Support',
        body: 'Our trainers are multilingual, which allows for effective communication and training delivery in various local languages, ensuring comprehension and engagement from all participants.',
      },
    ],
  },
]

function WhyCard({ title, variant, items }) {
  const isLight = variant === 'light'
  return (
    <article
      className={`flex flex-col rounded-[10px] border p-8 sm:p-10 ${
        isLight
          ? 'border-[#060e67] bg-[#e8f2ff] text-[#060e67]'
          : 'border-[#1926ae] bg-[#07117a] text-white'
      }`}
    >
      <h3 className="font-['Unbounded'] text-xl font-medium tracking-wide">{title}</h3>
      <div className="mt-8 space-y-8">
        {items.map((item) => (
          <div key={item.heading}>
            <h4 className="text-lg font-bold text-[#fa7304]">{item.heading}</h4>
            <p className={`mt-3 text-base leading-relaxed ${isLight ? 'text-[#060e67]' : 'text-[#ecf2ff]'}`}>
              {item.body}
            </p>
          </div>
        ))}
      </div>
    </article>
  )
}

export function WhyChooseUsSection({ showBanner = true }) {
  return (
    <section className="w-full bg-[#060e67]">
      {showBanner && (
      <div className="relative h-[203px] w-full overflow-hidden">
        <img src={assets.aboutBanner} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(0.73deg, rgb(6, 14, 103) 19.7%, rgba(6, 14, 103, 0.77) 65.3%, rgba(6, 14, 103, 0.05) 100%)',
          }}
        />
        <div className="relative z-10 flex h-full items-center justify-center px-6">
          <SectionHeader
            title="WHY CHOOSE US"
            subtitle="Get to know about who we are and what we do"
            className="[&_h2]:text-[44px]"
          />
        </div>
      </div>
      )}

      <div className={`mx-auto grid max-w-[1420px] gap-6 px-6 sm:grid-cols-2 sm:px-10 lg:grid-cols-3 ${showBanner ? 'py-16' : 'pb-16 pt-4'}`}>
        {cards.map((card) => (
          <WhyCard key={card.title} {...card} />
        ))}
      </div>
    </section>
  )
}
