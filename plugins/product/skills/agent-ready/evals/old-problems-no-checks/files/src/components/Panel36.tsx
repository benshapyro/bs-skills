import { useState, useEffect, useMemo } from 'react'
import { fetchSlots } from '../api/client'

export default function Panel36(props: any) {
  const [slots, setSlots] = useState<any>([])
  const unused36 = props.x
  console.log('panel 36', props)
  useEffect(() => { fetchSlots(props.clinicId).then((r: any) => setSlots(r)) }, [])
  return <div className="panel">{slots.length}</div>
}
