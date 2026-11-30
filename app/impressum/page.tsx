import type { Metadata } from "next"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldGroup,
} from "@/components/ui/field"
import { ContactFormValidation } from "@/components/contact-form-validation"

export const metadata: Metadata = {
  title: "Impressum",
  description: "Impressum von munichclimbs",
  alternates: { canonical: "/impressum" },
  openGraph: {
    title: "Impressum | Munichclimbs",
    description: "Impressum von munichclimbs",
    url: "/impressum",
    locale: "de_DE",
  },
}

export default function ImpressumPage() {
  async function createPost(formData: FormData) {
    "use server";
    const name = formData.get('name')
    console.log(name);
  }
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-medium">Impressum</h1>
      <section className="space-y-4">
        <p>
          <span className="font-semibold">Copyright:</span><br />
          © 2013 munichclimbs.com<br />
          Alle Rechte vorbehalten.
        </p>
        <p>Inhaltlich verantwortlich gemäß § 6 MDStV:</p>
        <p>
          Bernd Ullmann<br />
          Petra-Kelly-Str. 29<br />
          80797 München<br />
          <a href="mailto:admin@munichclimbs.de" className="text-sky-700 underline-offset-2 hover:underline dark:text-sky-400">admin@munichclimbs.de</a>
        </p>
        <p>
          Konzeption und Design:<br />
          Bernd Ullmann
        </p>
        <p>
          Technische Umsetzung:<br />
          Bernd Ullmann | <a href="https://www.berndullmann.de" className="text-sky-700 underline-offset-2 hover:underline dark:text-sky-400" rel="noopener noreferrer">www.berndullmann.de</a>
        </p>
        <hr className="my-8 border-0 border-t border-gray-200 dark:border-gray-700"/>
        <h2 className="text-lg font-semibold">WICHTIGE HINWEISE:</h2>
        <p>
          Klettern ist eine Risikosportart, Fehler beim Ausüben der Sportart können mit schweren Verletzungen oder sogar tödlich enden.
          <br />
          Die Informationen auf www.munichclimbs.de sind nach bestem Wissen recherchiert. Trotzdem können Fehler und Ungenauigkeiten NICHT vollständig ausgeschlossen werden.
          <br />
          Alle Angaben erfolgen ohne Gewähr. Eine Haftung für Schäden, die sich aus der Verwendung der veröffentlichten Inhalte ergeben, ist ausgeschlossen.<br />
          Die Website www.munichclimbs.de ist ein freiwilliges NICHT-kommerzielles Informationsangebot über die Klettergebiete rund um München.
        </p>
        <i className="text-sm pt-4">
          Stand: {new Date().toLocaleDateString("de-DE")}
        </i>
        <hr className="my-8 border-0 border-t border-gray-200 dark:border-gray-700"/>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Kontakt</h2>
				<p className="mb-4 text-sm text-gray-600 dark:text-gray-400">Du hast Fragen, Anregungen, Ergänzungen? Bitte schreib uns!</p>
        <form action={createPost}>
          <FieldGroup>
            <ContactFormValidation />
            <Field orientation="horizontal">
              <Button type="submit">Nachricht senden</Button>
            </Field>
          </FieldGroup>
        </form>
      </section>
    </div>
  )
}
