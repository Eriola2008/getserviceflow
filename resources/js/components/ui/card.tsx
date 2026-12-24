import * as React from "react"

import { cn } from "@/lib/utils"

type CardVariant = "surface" | "panel"

// Liquid Glass partout (2026-12-24), en DEUX paliers jamais cumulés sur le même élément (voir
// app.css) : "surface" (défaut, verre léger — lisible sur une liste/table dense, utilisé par
// quasiment toutes les cartes de l'app) vs "panel" (verre fort — écrans vitrine/tarifs/héros,
// explicitement choisi via `variant="panel"`). Un `variant` plutôt qu'empiler une classe
// `glass-panel` par-dessus la classe de base : les deux utilitaires ciblent exactement les mêmes
// propriétés CSS (fond/bordure/ombre/flou), les cumuler laisserait l'ordre de déclaration dans
// la feuille de style compilée décider arbitrairement laquelle "gagne".
const CARD_VARIANT_CLASSES: Record<CardVariant, string> = {
  surface: "glass-surface",
  panel: "glass-panel",
}

function Card({
  className,
  variant = "surface",
  ...props
}: React.ComponentProps<"div"> & { variant?: CardVariant }) {
  return (
    <div
      data-slot="card"
      className={cn(
        CARD_VARIANT_CLASSES[variant],
        "text-card-foreground flex flex-col gap-6 rounded-xl py-6",
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn("flex flex-col gap-1.5 px-6", className)}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn("leading-none font-semibold", className)}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-6", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center px-6", className)}
      {...props}
    />
  )
}

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent }
