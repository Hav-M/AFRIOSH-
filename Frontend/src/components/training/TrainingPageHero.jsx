import { PageHero } from '../ui/PageHero.jsx'
import { assets } from '../../constants/figmaAssets.js'

export function TrainingPageHero() {
  return (
    <PageHero
      title="Health and Safety Training Services"
      subtitle="Get to know about who we are and what we do"
      imageSrc={assets.trainingHero}
      imageClassName="object-[center_20%]"
    />
  )
}
