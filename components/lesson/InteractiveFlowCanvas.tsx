'use client';

import { useState } from 'react';
import type { SimConfigData } from '@/lib/curriculum';

export function InteractiveFlowCanvas({ config }: { config: SimConfigData }) {
  const steps = Array.isArray(config?.steps) ? config.steps : [];
  const nodes = Array.isArray(config?.nodes) ? config.nodes : [];
  const edges = Array.isArray(config?.edges) ? config.edges : [];
  const metrics = Array.isArray(config?.metrics) ? config.metrics : [];

  const [stepIndex, setStepIndex] = useState(0);

  if (steps.length === 0) {
    return null;
  }

  const currentStep = steps[Math.min(stepIndex, steps.length - 1)];
  const activeNodes = new Set(currentStep.active_node_ids ?? []);
  const activeEdges = new Set(currentStep.active_edge_ids ?? []);
  const metricValues = currentStep.metric_values ?? {};

  const nodeLabelMap = new Map(nodes.map((n) => [n.id, n.label]));

  return (
    <section className="my-8 rounded-lg border border-fd-border bg-fd-card p-5 text-fd-foreground">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-fd-border pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded border border-fd-border px-2 py-0.5 font-mono text-[11px] uppercase text-fd-muted-foreground">
              Interactive Flow · {config.mode ?? 'step-flow'}
            </span>
            <span className="font-mono text-xs text-fd-muted-foreground tabular-nums">
              Step {stepIndex + 1} / {steps.length}
            </span>
          </div>
          <h3 className="mt-1.5 text-base font-semibold tracking-tight">{config.title}</h3>
        </div>
        <button
          type="button"
          onClick={() => setStepIndex(0)}
          disabled={stepIndex === 0}
          className="rounded-md border border-fd-border px-3 py-1.5 font-mono text-xs transition hover:bg-fd-accent disabled:cursor-not-allowed disabled:opacity-40"
        >
          Reset
        </button>
      </div>

      {/* Live Metric Scoreboard */}
      {metrics.length > 0 && (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {metrics.map((metric) => {
            const val = metricValues[metric.id] ?? '—';
            return (
              <div
                key={metric.id}
                className="rounded-md border border-fd-border bg-fd-background px-3.5 py-2.5"
              >
                <div className="font-mono text-[11px] uppercase tracking-wider text-fd-muted-foreground">
                  {metric.label}
                </div>
                <div className="mt-1 font-mono text-lg font-semibold tabular-nums">
                  {val}
                  {metric.unit ? (
                    <span className="ml-1 text-xs font-normal text-fd-muted-foreground">
                      {metric.unit}
                    </span>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Nodes Grid */}
      {nodes.length > 0 && (
        <div className="mt-5">
          <div className="mb-2 font-mono text-[11px] uppercase tracking-wider text-fd-muted-foreground">
            System Nodes
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {nodes.map((node) => {
              const isActive = activeNodes.has(node.id);
              return (
                <div
                  key={node.id}
                  className={
                    isActive
                      ? 'rounded-md border-2 border-fd-foreground bg-fd-foreground px-3.5 py-3 text-fd-background transition'
                      : 'rounded-md border border-fd-border bg-fd-background px-3.5 py-3 text-fd-muted-foreground transition'
                  }
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider opacity-75">
                      {node.type}
                    </span>
                    {isActive && (
                      <span className="font-mono text-[10px] font-semibold uppercase">
                        Active
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-sm font-medium">{node.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Edges / Transitions */}
      {edges.length > 0 && (
        <div className="mt-5">
          <div className="mb-2 font-mono text-[11px] uppercase tracking-wider text-fd-muted-foreground">
            Decision Paths
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {edges.map((edge, idx) => {
              const edgeKey = edge.id ?? `${edge.from}-${edge.to}`;
              const isActive = activeEdges.has(edgeKey);
              const fromLabel = nodeLabelMap.get(edge.from) ?? edge.from;
              const toLabel = nodeLabelMap.get(edge.to) ?? edge.to;

              return (
                <div
                  key={`${edgeKey}-${idx}`}
                  className={
                    isActive
                      ? 'flex items-center justify-between gap-2 rounded-md border border-fd-foreground bg-fd-background px-3 py-2 text-xs font-medium text-fd-foreground'
                      : 'flex items-center justify-between gap-2 rounded-md border border-fd-border bg-fd-background/50 px-3 py-2 text-xs text-fd-muted-foreground opacity-65'
                  }
                >
                  <span className="truncate">
                    {fromLabel} → {toLabel}
                  </span>
                  <span className="shrink-0 font-mono text-[11px]">{edge.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Step Explanation */}
      <div className="mt-5 rounded-md border border-fd-border bg-fd-background p-4">
        <div className="font-mono text-xs font-semibold">
          {currentStep.step_number}. {currentStep.title}
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-fd-muted-foreground">
          {currentStep.explanation}
        </p>
      </div>

      {/* Controls */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {steps.map((s, idx) => (
            <button
              key={s.step_number ?? idx}
              type="button"
              onClick={() => setStepIndex(idx)}
              className={
                idx === stepIndex
                  ? 'h-7 w-7 rounded border border-fd-foreground bg-fd-foreground font-mono text-xs font-semibold text-fd-background'
                  : 'h-7 w-7 rounded border border-fd-border bg-fd-background font-mono text-xs text-fd-muted-foreground hover:bg-fd-accent'
              }
            >
              {idx + 1}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
            disabled={stepIndex === 0}
            className="rounded-md border border-fd-border px-3 py-1.5 font-mono text-xs transition hover:bg-fd-accent disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={() => setStepIndex((i) => Math.min(steps.length - 1, i + 1))}
            disabled={stepIndex >= steps.length - 1}
            className="rounded-md border border-fd-foreground bg-fd-foreground px-3 py-1.5 font-mono text-xs font-medium text-fd-background transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next Step
          </button>
        </div>
      </div>
    </section>
  );
}
