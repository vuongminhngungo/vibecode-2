"use client";

import { useState, memo } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  ZoomableGroup,
} from "react-simple-maps";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// GeoJSON URL for world map
const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

// Conflict regions with mock data - in a real app, this would be derived from news analysis
const CONFLICT_REGIONS: Record<string, { name: string; level: "high" | "medium" | "low"; articles: number }> = {
  UKR: { name: "Ukraine", level: "high", articles: 25 },
  RUS: { name: "Russia", level: "high", articles: 18 },
  ISR: { name: "Israel", level: "high", articles: 22 },
  PSE: { name: "Palestine", level: "high", articles: 20 },
  SYR: { name: "Syria", level: "medium", articles: 8 },
  YEM: { name: "Yemen", level: "medium", articles: 6 },
  SDN: { name: "Sudan", level: "medium", articles: 7 },
  MMR: { name: "Myanmar", level: "medium", articles: 5 },
  AFG: { name: "Afghanistan", level: "low", articles: 4 },
  IRQ: { name: "Iraq", level: "low", articles: 3 },
  LBY: { name: "Libya", level: "low", articles: 2 },
  ETH: { name: "Ethiopia", level: "low", articles: 3 },
};

// Color mapping based on conflict level
const getConflictColor = (level?: "high" | "medium" | "low"): string => {
  switch (level) {
    case "high":
      return "var(--chart-5)"; // Red tone
    case "medium":
      return "var(--chart-4)"; // Orange tone
    case "low":
      return "var(--chart-1)"; // Yellow tone
    default:
      return "var(--muted)";
  }
};

interface WorldMapProps {
  onRegionClick?: (regionId: string, regionName: string) => void;
}

function WorldMapComponent({ onRegionClick }: WorldMapProps) {
  const [tooltipContent, setTooltipContent] = useState<{
    name: string;
    articles: number;
    level: string;
  } | null>(null);

  return (
    <TooltipProvider>
      <div className="relative w-full aspect-[2/1] bg-card border rounded-lg overflow-hidden">
        <ComposableMap
          projectionConfig={{
            scale: 147,
            center: [0, 20],
          }}
          className="w-full h-full"
        >
          <ZoomableGroup>
            <Geographies geography={geoUrl}>
              {({ geographies }) =>
                geographies.map((geo) => {
                  const conflictData = CONFLICT_REGIONS[geo.id as string];
                  const isConflictRegion = !!conflictData;

                  return (
                    <Tooltip key={geo.rsmKey}>
                      <TooltipTrigger asChild>
                        <Geography
                          geography={geo}
                          fill={getConflictColor(conflictData?.level)}
                          stroke="var(--border)"
                          strokeWidth={0.5}
                          style={{
                            default: {
                              outline: "none",
                              cursor: isConflictRegion ? "pointer" : "default",
                            },
                            hover: {
                              fill: isConflictRegion
                                ? "var(--primary)"
                                : "var(--accent)",
                              outline: "none",
                            },
                            pressed: {
                              fill: "var(--primary)",
                              outline: "none",
                            },
                          }}
                          onMouseEnter={() => {
                            if (conflictData) {
                              setTooltipContent({
                                name: conflictData.name,
                                articles: conflictData.articles,
                                level: conflictData.level,
                              });
                            }
                          }}
                          onMouseLeave={() => {
                            setTooltipContent(null);
                          }}
                          onClick={() => {
                            if (isConflictRegion && onRegionClick) {
                              onRegionClick(geo.id as string, conflictData.name);
                            }
                          }}
                        />
                      </TooltipTrigger>
                      {conflictData && (
                        <TooltipContent>
                          <div className="text-sm">
                            <p className="font-semibold">{conflictData.name}</p>
                            <p className="text-muted-foreground">
                              {conflictData.articles} articles
                            </p>
                            <p className="capitalize text-xs">
                              Conflict level: {conflictData.level}
                            </p>
                          </div>
                        </TooltipContent>
                      )}
                    </Tooltip>
                  );
                })
              }
            </Geographies>
          </ZoomableGroup>
        </ComposableMap>

        {/* Legend */}
        <div className="absolute bottom-4 left-4 bg-background/80 backdrop-blur-sm p-3 rounded-lg border">
          <p className="text-xs font-medium mb-2">Conflict Intensity</p>
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2">
              <div
                className="size-3 rounded-sm"
                style={{ backgroundColor: "var(--chart-5)" }}
              />
              <span className="text-xs">High</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="size-3 rounded-sm"
                style={{ backgroundColor: "var(--chart-4)" }}
              />
              <span className="text-xs">Medium</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="size-3 rounded-sm"
                style={{ backgroundColor: "var(--chart-1)" }}
              />
              <span className="text-xs">Low</span>
            </div>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}

export const WorldMap = memo(WorldMapComponent);
