'use client';

import '@xyflow/react/dist/style.css';
import { useEffect, useMemo, useState } from 'react';
import dagre from 'dagre';
import {
  Background,
  BackgroundVariant,
  BaseEdge,
  Controls,
  EdgeLabelRenderer,
  getSmoothStepPath,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  useReactFlow,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
} from '@xyflow/react';
import type { SimConfigData } from '@/lib/curriculum';

type NodeTone = 'neutral' | 'positive' | 'risk';

interface FlowNodeData extends Record<string, unknown> {
  label: string;
  nodeType: string;
  isActive: boolean;
  isVisited: boolean;
  tone: NodeTone;
  targetPos: Position;
  sourcePos: Position;
}

function inferNodeTone(id: string, label: string, nodeType?: string): NodeTone {
  const text = `${id} ${label} ${nodeType ?? ''}`.toLowerCase();
  if (/bias|wrong|fail|graveyard|risk|ignore|trap|zero|leak|unused|skip/.test(text)) {
    return 'risk';
  }
  if (/validat|fit|right|success|adopt|needed|win|pass|evidence/.test(text)) {
    return 'positive';
  }
  return 'neutral';
}

function FlowNode({ data }: NodeProps<Node<FlowNodeData>>) {
  const { targetPos, sourcePos, tone, isActive, isVisited } = data;

  let cardStyle =
    'border-zinc-300 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300';

  if (tone === 'positive') {
    cardStyle = isActive
      ? 'border-2 border-emerald-500 bg-emerald-500/15 text-zinc-950 dark:text-zinc-50 shadow-sm'
      : 'border-emerald-500/45 bg-white text-zinc-800 dark:border-emerald-500/40 dark:bg-zinc-950 dark:text-zinc-200';
  } else if (tone === 'risk') {
    cardStyle = isActive
      ? 'border-2 border-rose-500 bg-rose-500/15 text-zinc-950 dark:text-zinc-50 shadow-sm'
      : 'border-rose-500/45 bg-white text-zinc-800 dark:border-rose-500/40 dark:bg-zinc-950 dark:text-zinc-200';
  } else if (isActive) {
    cardStyle =
      'border-2 border-zinc-950 bg-zinc-950 text-zinc-50 dark:border-zinc-50 dark:bg-zinc-50 dark:text-zinc-950 shadow-sm';
  } else if (isVisited) {
    cardStyle =
      'border-zinc-500 bg-zinc-100 text-zinc-900 dark:border-zinc-500 dark:bg-zinc-900 dark:text-zinc-100';
  }

  return (
    <div
      className={`min-w-[160px] max-w-[200px] cursor-pointer rounded-md border px-3 py-2 transition ${cardStyle}`}
    >
      <Handle
        type="target"
        position={targetPos}
        className="!h-2 !w-2 !border-fd-border !bg-fd-muted-foreground"
      />
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[9px] uppercase tracking-wider opacity-75">
          {data.nodeType}
        </span>
        <span className="flex items-center gap-1 font-mono text-[9px] font-semibold uppercase">
          {tone === 'positive' && (
            <span className="text-emerald-600 dark:text-emerald-400" aria-label="validated">
              ✓
            </span>
          )}
          {tone === 'risk' && (
            <span className="text-rose-600 dark:text-rose-400" aria-label="risk">
              ✕
            </span>
          )}
          {isActive ? 'Active' : !isActive && isVisited && tone === 'neutral' ? '✓' : null}
        </span>
      </div>
      <div className="mt-0.5 text-xs font-medium leading-snug">{data.label}</div>
      <Handle
        type="source"
        position={sourcePos}
        className="!h-2 !w-2 !border-fd-border !bg-fd-muted-foreground"
      />
    </div>
  );
}

const nodeTypes = { flowNode: FlowNode };

interface FlowEdgeData extends Record<string, unknown> {
  labelText: string;
  isActive: boolean;
  tone: NodeTone;
}

function FlowEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
  data,
}: EdgeProps<Edge<FlowEdgeData>>) {
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 12,
  });

  const isActive = Boolean(data?.isActive);
  const labelText = data?.labelText ?? '';
  const tone = data?.tone ?? 'neutral';

  const strokeColor =
    tone === 'risk'
      ? isActive
        ? '#f43f5e'
        : '#e11d48'
      : tone === 'positive'
        ? isActive
          ? '#10b981'
          : '#059669'
        : isActive
          ? '#a1a1aa'
          : '#71717a';

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          stroke: strokeColor,
          strokeWidth: isActive ? 2.25 : 1.5,
          opacity: isActive ? 1 : 0.65,
        }}
      />
      {labelText && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              pointerEvents: 'all',
              zIndex: 20,
              maxWidth: 150,
              whiteSpace: 'normal',
              textAlign: 'center',
              lineHeight: 1.25,
            }}
            className={`rounded-md border px-2 py-1 text-[11px] font-medium shadow-sm ${
              isActive
                ? 'border-zinc-900 bg-white text-zinc-950 dark:border-zinc-400 dark:bg-zinc-900 dark:text-zinc-100'
                : 'border-zinc-300 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300'
            }`}
          >
            {labelText}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

const edgeTypes = { flowEdge: FlowEdge };

function FlowViewportSync({
  nodesCount,
  stepsCount,
  isMobile,
}: {
  nodesCount: number;
  stepsCount: number;
  isMobile: boolean;
}) {
  const { fitView } = useReactFlow();
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      fitView({ padding: 0.16, minZoom: 0.25, duration: 200 });
    });
    return () => cancelAnimationFrame(id);
  }, [fitView, nodesCount, stepsCount, isMobile]);
  return null;
}

function computeDagreLayout(
  rawNodes: SimConfigData['nodes'],
  rawEdges: SimConfigData['edges'],
  isVertical: boolean
) {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({
    rankdir: isVertical ? 'TB' : 'LR',
    ranksep: isVertical ? 115 : 190,
    nodesep: isVertical ? 95 : 90,
    marginx: 24,
    marginy: 24,
  });

  const nodeWidth = 240;
  const nodeHeight = 92;

  for (const n of rawNodes) {
    g.setNode(n.id, { width: nodeWidth, height: nodeHeight });
  }
  for (const e of rawEdges) {
    if (g.hasNode(e.from) && g.hasNode(e.to)) {
      g.setEdge(e.from, e.to);
    }
  }

  dagre.layout(g);

  const posMap = new Map<string, { x: number; y: number }>();
  for (const n of rawNodes) {
    if (typeof n.x === 'number' && typeof n.y === 'number') {
      posMap.set(n.id, { x: n.x, y: n.y });
    } else {
      const layoutNode = g.node(n.id);
      if (layoutNode) {
        posMap.set(n.id, {
          x: layoutNode.x - nodeWidth / 2,
          y: layoutNode.y - nodeHeight / 2,
        });
      } else {
        posMap.set(n.id, { x: 0, y: 0 });
      }
    }
  }

  return posMap;
}

export function InteractiveFlowCanvas({ config }: { config: SimConfigData }) {
  const steps = Array.isArray(config?.steps) ? config.steps : [];
  const rawNodes = Array.isArray(config?.nodes) ? config.nodes : [];
  const rawEdges = Array.isArray(config?.edges) ? config.edges : [];
  const metrics = Array.isArray(config?.metrics) ? config.metrics : [];

  const [stepIndex, setStepIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [mobileView, setMobileView] = useState<'flow' | 'list'>('flow');

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const currentStep = steps[Math.min(stepIndex, Math.max(0, steps.length - 1))];
  const activeNodes = useMemo(
    () => new Set(currentStep?.active_node_ids ?? []),
    [currentStep]
  );
  const activeEdges = useMemo(
    () => new Set(currentStep?.active_edge_ids ?? []),
    [currentStep]
  );
  const visitedNodes = useMemo(
    () => new Set(steps.slice(0, stepIndex).flatMap((s) => s.active_node_ids ?? [])),
    [steps, stepIndex]
  );

  const isBranching = useMemo(() => {
    const outCount = new Map<string, number>();
    for (const e of rawEdges) {
      outCount.set(e.from, (outCount.get(e.from) ?? 0) + 1);
      if ((outCount.get(e.from) ?? 0) >= 2) return true;
    }
    return false;
  }, [rawEdges]);

  const useVerticalFlow = isMobile || isBranching || rawNodes.length > 4;
  const isTallFlow = rawNodes.length > 4 || isBranching;

  const flowNodes: Node<FlowNodeData>[] = useMemo(() => {
    const posMap = computeDagreLayout(rawNodes, rawEdges, useVerticalFlow);
    const targetPos = useVerticalFlow ? Position.Top : Position.Left;
    const sourcePos = useVerticalFlow ? Position.Bottom : Position.Right;

    return rawNodes.map((n) => {
      const pos = posMap.get(n.id) ?? { x: 0, y: 0 };
      return {
        id: n.id,
        type: 'flowNode',
        position: pos,
        data: {
          label: n.label,
          nodeType: n.type,
          isActive: activeNodes.has(n.id),
          isVisited: !activeNodes.has(n.id) && visitedNodes.has(n.id),
          tone: inferNodeTone(n.id, n.label, n.type),
          targetPos,
          sourcePos,
        },
      };
    });
  }, [rawNodes, rawEdges, useVerticalFlow, activeNodes, visitedNodes]);

  const flowEdges: Edge<FlowEdgeData>[] = useMemo(() => {
    const nodeToneMap = new Map(
      rawNodes.map((n) => [n.id, inferNodeTone(n.id, n.label, n.type)])
    );
    return rawEdges.map((edge, idx) => {
      const edgeKey = edge.id ?? `${edge.from}-${edge.to}`;
      const isActive = activeEdges.has(edgeKey);
      const edgeTone = inferNodeTone(edgeKey, edge.label, nodeToneMap.get(edge.to));
      const arrowColor =
        edgeTone === 'risk'
          ? '#f43f5e'
          : edgeTone === 'positive'
            ? '#10b981'
            : isActive
              ? '#a1a1aa'
              : '#71717a';

      return {
        id: `${edgeKey}-${idx}`,
        type: 'flowEdge',
        source: edge.from,
        target: edge.to,
        animated: isActive,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 14,
          height: 14,
          color: arrowColor,
        },
        data: {
          labelText: edge.label,
          isActive,
          tone: edgeTone,
        },
      };
    });
  }, [rawEdges, rawNodes, activeEdges]);

  if (steps.length === 0 || !currentStep) {
    return null;
  }

  const metricValues = currentStep.metric_values ?? {};

  function handleNodeClick(_: unknown, node: Node) {
    const targetStepIdx = steps.findIndex((s) =>
      (s.active_node_ids ?? []).includes(node.id)
    );
    if (targetStepIdx !== -1) {
      setStepIndex(targetStepIdx);
    }
  }

  return (
    <section className="my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-fd-foreground sm:p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border pb-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded border border-fd-border px-2 py-0.5 font-mono text-[10px] uppercase text-fd-muted-foreground">
              Interactive Flow
            </span>
            <span className="font-mono text-xs text-fd-muted-foreground tabular-nums">
              Step {stepIndex + 1} / {steps.length}
            </span>
          </div>
          <h3 className="mt-1 truncate text-base font-semibold tracking-tight">
            {config.title}
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-md border border-fd-border sm:hidden">
            <button
              type="button"
              onClick={() => setMobileView('flow')}
              className={`px-2.5 py-1 font-mono text-[11px] ${
                mobileView === 'flow'
                  ? 'bg-fd-foreground text-fd-background'
                  : 'text-fd-muted-foreground'
              }`}
            >
              Flow
            </button>
            <button
              type="button"
              onClick={() => setMobileView('list')}
              className={`px-2.5 py-1 font-mono text-[11px] ${
                mobileView === 'list'
                  ? 'bg-fd-foreground text-fd-background'
                  : 'text-fd-muted-foreground'
              }`}
            >
              List
            </button>
          </div>

          <button
            type="button"
            onClick={() => setStepIndex(0)}
            disabled={stepIndex === 0}
            className="min-h-9 rounded-md border border-fd-border px-3 py-1.5 font-mono text-xs transition hover:bg-fd-accent disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-8"
          >
            Reset
          </button>
        </div>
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

      {/* React Flow Canvas OR Mobile List Fallback */}
      {isMobile && mobileView === 'list' ? (
        <div className="mt-4 space-y-2">
          {rawNodes.map((node) => {
            const isActive = activeNodes.has(node.id);
            const isVisited = !isActive && visitedNodes.has(node.id);
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => {
                  const idx = steps.findIndex((s) =>
                    (s.active_node_ids ?? []).includes(node.id)
                  );
                  if (idx !== -1) setStepIndex(idx);
                }}
                className={`w-full rounded-md border px-3.5 py-2.5 text-left transition ${
                  isActive
                    ? 'border-2 border-fd-foreground bg-fd-foreground text-fd-background'
                    : isVisited
                      ? 'border-fd-foreground/50 bg-fd-background text-fd-foreground'
                      : 'border-fd-border bg-fd-background text-fd-muted-foreground'
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[10px] uppercase">
                  <span>{node.type}</span>
                  <span>{isActive ? 'Active' : isVisited ? '✓ Visited' : ''}</span>
                </div>
                <div className="mt-0.5 text-sm font-medium">{node.label}</div>
              </button>
            );
          })}
        </div>
      ) : (
        <div
          className={`mt-4 w-full overflow-hidden rounded-xl border border-fd-border bg-fd-background ${
            isTallFlow ? 'h-[520px] sm:h-[600px]' : 'h-[400px] sm:h-[440px]'
          }`}
          style={{
            width: '100%',
            height: isTallFlow ? (isMobile ? 520 : 600) : isMobile ? 400 : 440,
          }}
        >
          <ReactFlow
            key={useVerticalFlow ? 'vertical-flow' : 'horizontal-flow'}
            nodes={flowNodes}
            edges={flowEdges}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            onNodeClick={handleNodeClick}
            onInit={(instance) => instance.fitView({ padding: 0.16, minZoom: 0.25 })}
            minZoom={0.25}
            elevateEdgesOnSelect
            fitView
            fitViewOptions={{ padding: 0.16, minZoom: 0.25 }}
            nodesDraggable={false}
            nodesConnectable={false}
            proOptions={{ hideAttribution: true }}
            style={{ width: '100%', height: '100%' }}
          >
            <FlowViewportSync
              nodesCount={flowNodes.length}
              stepsCount={steps.length}
              isMobile={isMobile}
            />
            <Background variant={BackgroundVariant.Dots} gap={16} size={1} />
            <Controls showInteractive={false} />
          </ReactFlow>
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

      {/* Step Controls */}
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
