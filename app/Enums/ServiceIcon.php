<?php

namespace App\Enums;

/**
 * Liste fermée de pictogrammes disponibles pour un service (retour terrain, 2026-12-26) — jamais
 * une valeur arbitraire stockée en base, pour que le rendu côté client (mapping `icon` ->
 * composant Lucide dans `resources/js/lib/service-catalog.ts`) reste toujours cohérent. `Other`
 * est la valeur utilisée aussi bien pour un service "Autre service" côté catalogue que pour la
 * demande client en texte libre qui ne correspond à aucun service du catalogue.
 */
enum ServiceIcon: string
{
    case House = 'house';
    case Apartment = 'apartment';
    case Villa = 'villa';
    case Office = 'office';
    case LivingRoom = 'living_room';
    case Sofa = 'sofa';
    case Armchair = 'armchair';
    case Furniture = 'furniture';
    case Bed = 'bed';
    case Mattress = 'mattress';
    case Rug = 'rug';
    case Carpet = 'carpet';
    case Curtain = 'curtain';
    case Window = 'window';
    case Kitchen = 'kitchen';
    case Bathroom = 'bathroom';
    case ConstructionCleanup = 'construction_cleanup';
    case Moving = 'moving';
    case Car = 'car';
    case Motorcycle = 'motorcycle';
    case Bike = 'bike';
    // Annuaire universel client (retour terrain, 2026-12-26) : ajoutés pour couvrir la liste
    // complète demandée côté portail client, jamais limitée au seul catalogue configuré par une
    // organisation — voir `resources/js/lib/service-catalog.ts` (`UNIVERSAL_CLEANING_CATALOG`).
    case Chair = 'chair';
    case Shop = 'shop';
    case CarSeats = 'car_seats';
    case Stroller = 'stroller';
    case DeepCleaning = 'deep_cleaning';
    case Disinfection = 'disinfection';
    case Other = 'other';
}
