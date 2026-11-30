"use client"

import { useState } from "react"

import {
  Field,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "./ui/textarea"

export function ContactFormValidation() {
  const [emailInvalid, setEmailInvalid] = useState(false)
  const [nameInvalid, setNameInvalid] = useState(false)
  const [subjectInvalid, setSubjectInvalid] = useState(false)
  const [messageInvalid, setMessageInvalid] = useState(false)

  return (
    <>
      <Field data-invalid={nameInvalid || undefined}>
        <FieldLabel htmlFor="name">Name *</FieldLabel>
        <Input 
          id="name"
          name="name" 
          required
          aria-invalid={nameInvalid || undefined}
          onInvalid={() => setNameInvalid(true)}
          onInput={(event) => {
            if (event.currentTarget.validity.valid) {
              setNameInvalid(false)
            }
          }}
          placeholder="Name"   
        />
        {nameInvalid && <FieldError>Bitte gib deinen Namen an.</FieldError>}
      </Field>
      <Field data-invalid={subjectInvalid || undefined}>
        <FieldLabel htmlFor="betreff">Betreff *</FieldLabel>
        <Input 
          id="betreff"
          name="betreff" 
          required
          aria-invalid={subjectInvalid || undefined}
          onInvalid={() => setSubjectInvalid(true)}
          onInput={(event) => {
            if (event.currentTarget.validity.valid) {
              setSubjectInvalid(false)
            }
          }}
          placeholder="Betreff"   
        />
        {subjectInvalid && <FieldError>Bitte gib einen Betreff an.</FieldError>}
      </Field>
      <Field data-invalid={emailInvalid || undefined}>
        <FieldLabel htmlFor="email">Email *</FieldLabel>
        <Input
          id="email"
          name="email"
          type="email"
          required
          aria-invalid={emailInvalid || undefined}
          onInvalid={() => setEmailInvalid(true)}
          onInput={(event) => {
            if (event.currentTarget.validity.valid) {
              setEmailInvalid(false)
            }
          }}
          placeholder="Email"
        />
        {emailInvalid && <FieldError>Enter a valid email address.</FieldError>}
      </Field>
      <Field data-invalid={messageInvalid || undefined}>
        <FieldLabel htmlFor="message">Nachricht *</FieldLabel>
        <Textarea 
          id="message" 
          name="message"
          required
          aria-invalid={messageInvalid || undefined}
          onInvalid={() => setMessageInvalid(true)}
          onInput={(event) => {
            if (event.currentTarget.validity.valid) {
              setMessageInvalid(false)
            }
          }}
          placeholder="Nachricht"  />
        {messageInvalid && <FieldError>Bitte gib eine Nachricht an.</FieldError>}
      </Field>
    </>
  )
}
