import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { generateIdCardDataUrl } from '../../utils/idCardGenerator.js'
import { Lanyard } from '../ui/Lanyard.jsx'

export function WelcomeIdCardOverlay({ user, onContinue }) {
  const [cardImage, setCardImage] = useState('/assets/logo-mark.png')

  useEffect(() => {
    let active = true
    generateIdCardDataUrl({
      name: user?.name,
      email: user?.email,
      role: user?.role,
    }).then((url) => {
      if (active && url) {
        setCardImage(url)
      }
    })
    return () => {
      active = false
    }
  }, [user?.name, user?.email, user?.role])

  useEffect(() => {
    const timer = setTimeout(() => {
      onContinue?.()
    }, 5000)
    return () => clearTimeout(timer)
  }, [onContinue])

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 bg-bg/92 backdrop-blur-md flex flex-col items-center justify-center p-4"
    >
      <div className="w-full max-w-md h-[440px] sm:h-[520px]">
        <Lanyard
          frontImage={cardImage}
          backImage="/assets/logo-mark.png"
          imageFit="cover"
          cardColor="#ffffff"
          strapColor="#102B50"
          metal="gold"
          finish="glossy"
          orientation="portrait"
          size={0.65}
        />
      </div>

      <button
        type="button"
        onClick={onContinue}
        className="ps-btn ps-btn-primary mt-2 px-5 h-10 shadow-md"
      >
        <span>Continue to Dashboard</span>
        <ArrowRight size={15} />
      </button>
    </div>
  )
}
