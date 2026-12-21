import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { HeroSection } from '@/components/sections/HeroSection'
import { ExperienceSection } from '@/components/sections/ExperienceSection'
import { ProjectsSection } from '@/components/sections/ProjectsSection'
import { SkillsSection } from '@/components/sections/SkillsSection'
import { EducationSection } from '@/components/sections/EducationSection'
import { RecommendationsSection } from '@/components/sections/RecommendationsSection'

export default function Home() {
  return (
    <div className='min-h-screen bg-[#f2f2f4] text-[#0e0e12]'>
      <Navbar />

      <main id='main-content'>
        <HeroSection />
        <ExperienceSection />
        <ProjectsSection />
        <SkillsSection />
        <EducationSection />
        <RecommendationsSection />
      </main>

      <Footer />
    </div>
  )
}
