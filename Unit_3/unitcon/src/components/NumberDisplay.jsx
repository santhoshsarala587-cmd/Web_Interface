import { splitScientific } from '../utils/formatResult.js'

/** Renders a formatted number; scientific notation (1.5e12) becomes 1.5 × 10¹². */
export default function NumberDisplay({ text }) {
  const sci = splitScientific(text)
  if (!sci) return <>{text}</>
  return (
    <>
      {sci.mantissa} × 10<sup>{sci.exponent}</sup>
    </>
  )
}
