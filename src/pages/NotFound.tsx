import { Link } from 'react-router-dom'
import { Icon } from '../components/ui/Icon'
import { useTitle } from '../lib/useTitle'

export function NotFound() {
  useTitle('Signal lost')
  return (
    <div className="mx-auto flex min-h-[70svh] max-w-shell flex-col items-center justify-center px-6 pt-24 text-center">
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/25">Error 404</p>
      <h1 className="display mt-5 text-[clamp(3.4rem,10vw,6rem)]">
        Signal <span className="serif italic text-gradient">lost.</span>
      </h1>
      <p className="lede mt-5 max-w-[360px] text-[13.5px]">
        This path does not hold anything. The observatory is still here, waiting.
      </p>
      <Link to="/" className="btn btn-primary mt-8">
        Return to overview <Icon name="arrow-right" size={14} />
      </Link>
    </div>
  )
}
