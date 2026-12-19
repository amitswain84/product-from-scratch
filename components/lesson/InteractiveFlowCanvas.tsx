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
  const visitedNodes = new Set(
    steps.slice(0, stepIndex).flatMap((s) => s.active_node_ids ?? [])
  );
  const metricValues = currentStep.metric_values ?? {};
  const nodeLabelMap = new Map(nodes.map((n) => [n.id, n.label]));

  return (
    <section className="my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-fd-foreground sm:p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border pb-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded border border-fd-border px-2 py-0.5 font-mono text-[10px] uppercase text-fd-muted-foreground">
              Interactive Flow · {config.mode ?? 'step-flow'}
            </span>
            <span className="font-mono text-xs text-fd-muted-foreground tabular-nums">
              Step {stepIndex + 1} / {steps.length}
            </span>
          </div>
          <h3 className="mt-1 truncate text-base font-semibold tracking-tight">
            {config.title}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setStepIndex(0)}
          disabled={stepIndex === 0}
          className="min-h-10 rounded-md border border-fd-border px-3 py-1.5 font-mono text-xs transition hover:bg-fd-accent disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-8"
        >
          Reset
        </button>
      </div>

      {/* Compact Metric Bar */}
      {metrics.length > 0 && (
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {metrics.map((metric) => {
            const val = metricValues[metric.id] ?? '—';
            return (
              <div
                key={metric.id}
                className="rounded-md border border-fd-border bg-fd-background px-3 py-2"
              >
                <div className="truncate font-mono text-[10px] uppercase tracking-wider text-fd-muted-foreground">
                  {metric.label}
                </div>
                <div className="mt-0.5 font-mono text-base font-semibold tabular-nums sm:text-lg">
                  {val}
                  {metric.unit ? (
                    <span className="ml-1 text-[11px] font-normal text-fd-muted-foreground">
                      {metric.unit}
                    </span>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Nodes: single column on mobile, structured grid on md/lg */}
      {nodes.length > 0 && (
        <div className="mt-4">
          <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-fd-muted-foreground">
            System Nodes
          </div>
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
            {nodes.map((node) => {
              const isActive = activeNodes.has(node.id);
              const isCompleted = !isActive && visitedNodes.has(node.id);

              return (
                <div
                  key={node.id}
                  className={
                    isActive
                      ? 'rounded-md border-2 border-fd-foreground bg-fd-foreground px-3.5 py-2.5 text-fd-background transition'
                      : isCompleted
                        ? 'rounded-md border border-fd-foreground/50 bg-fd-background px-3.5 py-2.5 text-fd-foreground transition'
                        : 'rounded-md border border-fd-border bg-fd-background px-3.5 py-2.5 text-fd-muted-foreground transition'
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
                    {isCompleted && (
                      <span className="font-mono text-[10px] uppercase text-fd-muted-foreground">
                        ✓ Visited
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-sm font-medium">{node.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Edges / Decision Paths */}
      {edges.length > 0 && (
        <div className="mt-4">
          <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-fd-muted-foreground">
            Decision Paths
          </div>
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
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
      <div className="mt-4 rounded-md border border-fd-border bg-fd-background p-3.5 sm:p-4">
        <div className="font-mono text-xs font-semibold">
          {currentStep.step_number}. {currentStep.title}
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-fd-muted-foreground">
          {currentStep.explanation}
        </p>
      </div>

      {/* Mobile-First Controls */}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-nowrap gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {steps.map((s, idx) => (
            <button
              key={s.step_number ?? idx}
              type="button"
              onClick={() => setStepIndex(idx)}
              className={
                idx === stepIndex
                  ? 'h-9 w-9 shrink-0 rounded border border-fd-foreground bg-fd-foreground font-mono text-xs font-semibold text-fd-background sm:h-7 sm:w-7'
                  : 'h-9 w-9 shrink-0 rounded border border-fd-border bg-fd-background font-mono text-xs text-fd-muted-foreground hover:bg-fd-accent sm:h-7 sm:w-7'
              }
            >
              {idx + 1}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex">
          <button
            type="button"
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
            disabled={stepIndex === 0}
            className="min-h-10 rounded-md border border-fd-border px-3 py-1.5 font-mono text-xs transition hover:bg-fd-accent disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-8"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={() => setStepIndex((i) => Math.min(steps.length - 1, i + 1))}
            disabled={stepIndex >= steps.length - 1}
            className="min-h-10 rounded-md border border-fd-foreground bg-fd-foreground px-3 py-1.5 font-mono text-xs font-medium text-fd-background transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-8"
          >
            Next Step
          </button>
        </div>
      </div>
    </section>
  );
}
