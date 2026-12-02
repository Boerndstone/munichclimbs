import Image from "next/image"
import {
  Info,
  ArrowUp10,
  Skull,
  AlertTriangle,
  Trash2,
  Star
} from "lucide-react"

import type { RouteSummary, TopoSummary } from "@/lib/api"
import type { PublicComment } from "@/types/public-content"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { topoImageUrl } from "@/lib/media"
import { TopoTabs } from "@/components/topo-tabs"

function routeId(comment: PublicComment): number | undefined {
  return typeof comment.route?.id === "number" ? comment.route.id : undefined
}

function commentDate(comment: PublicComment): string | null {
  const value = comment.datetime ?? comment.createdAt
  if (!value) return null

  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : new Intl.DateTimeFormat("de-DE").format(date)
}

type TopoPath = { d: string; color: string; dot: boolean; dashed: boolean; startX: number; startY: number }

/** The existing database stores the established Symfony drawing paths as a PHP
 * literal. Read only the public drawing attributes needed for the SVG overlay. */
function topoPaths(pathCollection?: string | null): TopoPath[] {
  if (!pathCollection) return []

  return [...pathCollection.matchAll(/'d'\s*=>\s*'([^']+)'([\s\S]*?)(?=\],\s*\[|\]$)/g)].flatMap((match) => {
    const start = match[1].match(/m([\d.]+),([\d.]+)/i)
    if (!start) return []
    return [{
      d: match[1],
      color: match[2].match(/'color'\s*=>\s*'([^']+)'/)?.[1] ?? "#d97706",
      dot: /'dot'\s*=>\s*true/.test(match[2]),
      dashed: /'dashed'\s*=>\s*true/.test(match[2]),
      startX: Number(start[1]),
      startY: Number(start[2]),
    }]
  })
}

/**
 * Finds the final coordinate of the stored SVG path. The source path payloads
 * use relative commands extensively, so the white finish marker cannot be
 * positioned from the final numbers alone.
 */
function topoPathEndpoint(d: string): [number, number] | undefined {
  let x = 0
  let y = 0

  for (const segment of d.trim().match(/[a-zA-Z][^a-zA-Z]*/g) ?? []) {
    const command = segment[0]
    const values = segment.slice(1).trim().split(/[\s,]+/).filter(Boolean).map(Number)
    const relative = command === command.toLowerCase()
    const coordinate = (index: number, axis: "x" | "y") => values[index] ?? (axis === "x" ? x : y)

    switch (command.toLowerCase()) {
      case "m":
      case "l":
      case "t":
        x = relative ? x + (values[0] ?? 0) : coordinate(0, "x")
        y = relative ? y + (values[1] ?? 0) : coordinate(1, "y")
        break
      case "c":
        x = relative ? x + (values[4] ?? 0) : coordinate(4, "x")
        y = relative ? y + (values[5] ?? 0) : coordinate(5, "y")
        break
      case "s":
      case "q":
        x = relative ? x + (values[2] ?? 0) : coordinate(2, "x")
        y = relative ? y + (values[3] ?? 0) : coordinate(3, "y")
        break
      case "a":
        x = relative ? x + (values[5] ?? 0) : coordinate(5, "x")
        y = relative ? y + (values[6] ?? 0) : coordinate(6, "y")
        break
      case "h":
        x = relative ? x + (values[0] ?? 0) : coordinate(0, "x")
        break
      case "v":
        y = relative ? y + (values[0] ?? 0) : coordinate(0, "y")
        break
    }
  }

  return Number.isFinite(x) && Number.isFinite(y) ? [x, y] : undefined
}

function RouteTable({ routes, comments }: { routes: RouteSummary[]; comments: PublicComment[] }) {

  console.log(routes);
  if (!routes.length) {
    return <p className="p-4 text-sm text-muted-foreground">Für diesen Bereich sind noch keine Routen veröffentlicht.</p>
  }

  return (
    <div className="relative w-full overflow-x-auto">
      <table className="w-full caption-bottom border-collapse border-b border-[var(--theme-border)] text-sm font-medium leading-tight text-[var(--theme-text)]">
        <>
          {routes.map((route, index) => {
            const routeComments = comments.filter((comment) => routeId(comment) === route.id)
            return (
              <tbody key={route.id} className="border-b border-[var(--theme-border)]">
                <tr className="transition-colors hover:bg-[var(--theme-bg)]/50">
                  <td className="px-2 py-1 align-middle lg:px-2.5">{index + 1}</td>
                  <td className="px-2 py-1 align-middle lg:min-w-0 lg:whitespace-nowrap lg:px-2.5">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-1 lg:flex-nowrap lg:gap-y-0">
                      <span className="min-w-0 max-w-full shrink font-medium lg:truncate" title={route.name}>{route.name}</span>
                      {route.rating === -1 && <Trash2 className="size-4" /> }
                      {Array.from({ length: route.rating ?? 0 }, (_, index) => (
                        <Star key={index} className="size-4 text-yellow-700 dark:text-yellow-400" />
                      ))}
                      {route.protection === 2 ? (
                        <AlertTriangle className="size-4 text-red-700 dark:text-red-400" />
                      ) : route.protection === 3 ? (
                        <Skull className="size-4" />
                      ) : null}
                      {route.climbingStyle?.includes("multi-pitch") && <ArrowUp10 className="size-4" />}
                    </div>
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">{route.grade ?? "–"}</td>
                  <td className="hidden px-3 py-2 lg:table-cell">{route.firstAscent}{route.yearFirstAscent ? ` (${route.yearFirstAscent})` : ""}</td>
                  <td className="w-11 px-2 py-1 align-middle lg:w-12">
                    {routeComments.length > 0 && (
                      <Dialog>
                        <DialogTrigger
                          type="button"
                          className={buttonVariants({ variant: "ghost", size: "icon-sm", className: "rounded-full" })}
                          aria-label={`Kommentare zu ${route.name} öffnen`}
                        >
                          <Info className="size-4" aria-hidden="true" />
                        </DialogTrigger>
                        <DialogContent className="max-h-[calc(100dvh-2rem)] max-w-lg">
                          <header className="flex shrink-0 items-start justify-between gap-3 border-b px-4 py-3 pr-12 text-left">
                            <div className="min-w-0">
                              <DialogTitle className="text-left">
                                {route.name}{route.grade ? ` (${route.grade})` : ""}
                              </DialogTitle>
                              {Boolean(route.firstAscent || route.yearFirstAscent) && (
                                <DialogDescription className="mt-1 text-left">
                                  Erstbegehung: {route.firstAscent}{route.yearFirstAscent ? ` ${route.yearFirstAscent}` : ""}
                                </DialogDescription>
                              )}
                              {!route.firstAscent && !route.yearFirstAscent && (
                                <DialogDescription className="sr-only">
                                  Kommentare zur Route {route.name}
                                </DialogDescription>
                              )}
                            </div>
                            <DialogCloseButton />
                          </header>
                          <div className="min-h-0 overflow-y-auto px-4 text-left text-sm">
                            {routeComments.map((comment, commentIndex) => {
                              const date = commentDate(comment)
                              return (
                                <article
                                  key={comment.id}
                                  className={commentIndex > 0 ? "border-t border-border py-3" : "py-3"}
                                >
                                  <p className="whitespace-pre-line font-normal">
                                    {comment.comment.replace(/<[^>]*>/g, "")}
                                  </p>
                                  <p className="mt-2 text-xs italic text-muted-foreground">
                                    {comment.user?.username ?? "Anonym"}{date ? ` · ${date}` : ""}
                                  </p>
                                </article>
                              )
                            })}
                          </div>
                        </DialogContent>
                      </Dialog>
                    )}
                  </td>
                </tr>
              </tbody>
            )
          })}
        </>
      </table>
    </div>
  )
}

export function RockTopoSections({ topos, routes, comments }: { topos: TopoSummary[]; routes: RouteSummary[]; comments: PublicComment[] }) {
  const orderedTopos = [...topos].sort((left, right) => (left.number ?? 0) - (right.number ?? 0))
  const assignedTopoNumbers = new Set(orderedTopos.map((topo) => topo.number).filter((number): number is number => number !== null && number !== undefined))
  const otherRoutes = routes.filter((route) => route.topoId === null || route.topoId === undefined || !assignedTopoNumbers.has(route.topoId))

  return (
    <section className="min-w-0" aria-label="Routen nach Topo">
      {orderedTopos.length > 1 && (
        <TopoTabs
          items={[
            ...orderedTopos.map((topo) => ({ id: `topo-${topo.id}`, label: topo.name })),
            ...(otherRoutes.length > 0 ? [{ id: "weitere-routen", label: "Weitere Routen" }] : []),
          ]}
        />
      )}

      {orderedTopos.map((topo) => {
        const topoRoutes = routes.filter((route) => route.topoId === topo.number)

        return (
          <section key={topo.id} id={`topo-${topo.id}`} className="mb-4 scroll-mt-28">
            {topo.image && (
              <div className="relative bg-muted">
                <Image
                  src={topoImageUrl(topo.image)}
                  alt={`Topo ${topo.name}`}
                  width={1024}
                  height={820}
                  sizes="(min-width: 1024px) 750px, 100vw"
                  className="h-auto w-full"
                />
                {topoPaths(topo.pathCollection).length > 0 && (
                  <svg className="pointer-events-none absolute inset-0 size-full" viewBox="0 0 1024 820" preserveAspectRatio="none" aria-hidden="true">
                    {topoPaths(topo.pathCollection).map((path, index) => {
                      const endpoint = path.dot ? topoPathEndpoint(path.d) : undefined

                      return (
                        <g key={`${topo.id}-${index}`}>
                          <path d={path.d} fill="none" stroke={path.dashed ? "rgba(255,255,255,.96)" : "rgba(15,23,42,.72)"} strokeWidth="5.5" strokeDasharray={path.dashed ? "7 4" : undefined} strokeLinecap="round" strokeLinejoin="round" />
                          <path d={path.d} fill="none" stroke={path.color} strokeWidth="3" strokeDasharray={path.dashed ? "7 4" : undefined} strokeLinecap="round" strokeLinejoin="round" />
                          <circle cx={path.startX} cy={path.startY - 1} r="18" fill={path.color} stroke={path.dashed ? "rgba(255,255,255,.96)" : "rgba(15,23,42,.62)"} strokeWidth="1.5" />
                          <text x={path.startX} y={path.startY + 5} fill="#fff" fontSize="16" textAnchor="middle">{index + 1}</text>
                          {endpoint && <circle cx={endpoint[0]} cy={endpoint[1]} r="7" fill="#fff" />}
                        </g>
                      )
                    })}
                  </svg>
                )}
              </div>
            )}
            <RouteTable routes={topoRoutes} comments={comments} />
          </section>
        )
      })}

      {(otherRoutes.length > 0 || orderedTopos.length === 0) && (
        <Card id="weitere-routen" className="gap-0 overflow-hidden py-0 scroll-mt-28">
          <CardHeader className="border-b px-3 py-3">
            <CardTitle className="text-base font-medium">
              {orderedTopos.length ? "Weitere Routen" : "Routen"}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0"><RouteTable routes={orderedTopos.length ? otherRoutes : routes} comments={comments} /></CardContent>
        </Card>
      )}
    </section>
  )
}
