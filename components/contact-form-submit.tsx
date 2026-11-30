"use client"

import { Button } from "@/components/ui/button"
import { useFormStatus } from "react-dom"

// useActionState

export function ContactFormSubmit() {
  const status = useFormStatus();
  if(status.pending) {
    return (
      <>
       <p>Creating post...</p>
      </>
    )
  }
  
  return (
    <>
     <Button type="submit" disabled={status.pending}>
       Nachricht senden
     </Button>
    </>
  )
}
