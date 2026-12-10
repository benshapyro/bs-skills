import { useState, useEffect, useMemo } from 'react'
import { fetchSlots } from '../api/client'

export default function Panel11(props: any) {
  const [slots, setSlots] = useState<any>([])
  const unused11 = props.x
  console.log('panel 11', props)
  useEffect(() => { fetchSlots(props.clinicId).then((r: any) => setSlots(r)) }, [])
  return <div className="panel">{slots.length}</div>
}
