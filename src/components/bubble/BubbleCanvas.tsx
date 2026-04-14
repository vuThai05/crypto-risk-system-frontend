/* Bubble Canvas - D3-Force + Canvas 2D Rendering */
import { useEffect, useRef, useCallback } from 'react';
import { forceSimulation, forceManyBody, forceCenter, forceCollide } from 'd3-force';
import type { SimulationNodeDatum } from 'd3-force';
import { scaleSqrt } from 'd3-scale';
import type { RiskMapCoin, RiskLevel } from '../../api/types';

interface BubbleNode extends SimulationNodeDatum {
  id: string;
  coin: RiskMapCoin;
  radius: number;
  targetRadius: number;
  opacity: number;
  targetOpacity: number;
  x?: number;
  y?: number;
}

interface BubbleCanvasProps {
  coins: RiskMapCoin[];
  width: number;
  height: number;
  onCoinClick: (coin: RiskMapCoin) => void;
}

const riskColors: Record<RiskLevel, string> = {
  Low: '#14B8A6',
  Medium: '#F59E0B',
  High: '#F97316',
  Extreme: '#EF4444',
};

export function BubbleCanvas({ coins, width, height, onCoinClick }: BubbleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const simulationRef = useRef<ReturnType<typeof forceSimulation<BubbleNode>> | null>(null);
  const nodesRef = useRef<BubbleNode[]>([]);
  const hoveredRef = useRef<string | null>(null);
  const rafRef = useRef<number>(0);
  
  // Radius scale based on market cap
  const radiusScale = scaleSqrt()
    .domain([0, Math.max(...coins.map((c) => c.market_cap || 0), 1)])
    .range([15, 80]);
  
  // Initialize or update nodes
  useEffect(() => {
    const existingIds = new Set(nodesRef.current.map((n) => n.id));
    const newIds = new Set(coins.map((c) => c.coin_id));
    
    // Remove nodes that are no longer in data
    nodesRef.current = nodesRef.current.filter((n) => newIds.has(n.id));
    
    // Add new nodes
    coins.forEach((coin) => {
      if (!existingIds.has(coin.coin_id)) {
        const node: BubbleNode = {
          id: coin.coin_id,
          coin,
          x: width / 2 + (Math.random() - 0.5) * 100,
          y: height / 2 + (Math.random() - 0.5) * 100,
          radius: 0,
          targetRadius: radiusScale(coin.market_cap || 100000000),
          opacity: 0,
          targetOpacity: 1,
        };
        nodesRef.current.push(node);
      } else {
        // Update existing node
        const node = nodesRef.current.find((n) => n.id === coin.coin_id)!;
        node.coin = coin;
        node.targetRadius = radiusScale(coin.market_cap || 100000000);
        node.targetOpacity = 1;
      }
    });
    
    // Mark removed nodes for fade out
    nodesRef.current.forEach((node) => {
      if (!newIds.has(node.id)) {
        node.targetOpacity = 0;
      }
    });
  }, [coins, width, height]);
  
  // Setup D3 simulation
  useEffect(() => {
    if (!width || !height) return;
    
    simulationRef.current = forceSimulation<BubbleNode>(nodesRef.current)
      .force('charge', forceManyBody().strength(-30))
      .force('center', forceCenter(width / 2, height / 2))
      .force('collide', forceCollide<BubbleNode>().radius((d) => d.radius + 2).strength(0.7))
      .alphaDecay(0.02)
      .velocityDecay(0.3);
    
    return () => {
      simulationRef.current?.stop();
    };
  }, [width, height]);
  
  // Render loop
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Clear with gradient background
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, '#090514');
    gradient.addColorStop(1, '#0D0B1A');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    
    // Animate radii and opacity
    nodesRef.current.forEach((node) => {
      const dr = node.targetRadius - node.radius;
      const da = node.targetOpacity - node.opacity;
      
      if (Math.abs(dr) > 0.1) {
        node.radius += dr * 0.1;
      }
      if (Math.abs(da) > 0.01) {
        node.opacity += da * 0.1;
      }
      
      // Remove faded out nodes
      if (node.opacity <= 0.01 && node.targetOpacity === 0) {
        node.opacity = 0;
      }
    });
    
    // Sort by market cap (larger behind)
    const sortedNodes = [...nodesRef.current]
      .filter((n) => n.opacity > 0.01)
      .sort((a, b) => (a.coin.market_cap || 0) - (b.coin.market_cap || 0));
    
    // Draw bubbles
    sortedNodes.forEach((node) => {
      const { x, y, radius, opacity, coin } = node;
      if (x == null || y == null) return;
      
      const isHovered = hoveredRef.current === coin.coin_id;
      const scale = isHovered ? 1.05 : 1;
      const r = radius * scale;
      
      ctx.globalAlpha = opacity;
      
      // Glow effect for 24h change
      const change24h = coin.percent_change_24h || 0;
      const glowColor = change24h > 0 ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)';
      const glowIntensity = Math.min(Math.abs(change24h) / 10, 1) * 20;
      
      if (glowIntensity > 5) {
        ctx.shadowBlur = glowIntensity;
        ctx.shadowColor = glowColor;
      } else {
        ctx.shadowBlur = 0;
      }
      
      // Bubble fill with risk color
      const riskColor = riskColors[coin.risk_level];
      const bubbleGradient = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
      bubbleGradient.addColorStop(0, lightenColor(riskColor, 30));
      bubbleGradient.addColorStop(1, riskColor);
      
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = bubbleGradient;
      ctx.fill();
      
      // Stroke
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = isHovered ? 2 : 1;
      ctx.stroke();
      
      // Reset shadow
      ctx.shadowBlur = 0;
      
      // Label for top 20 by market cap
      if (coin.market_cap_rank <= 20 && r > 20) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.font = `600 ${Math.max(10, r / 3)}px Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(coin.symbol.toUpperCase(), x, y);
        
        // Rank badge
        ctx.font = `500 ${Math.max(8, r / 5)}px Inter, sans-serif`;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.fillText(`#${coin.market_cap_rank}`, x, y + r / 3);
      }
      
      // Hover tooltip indicator
      if (isHovered) {
        ctx.beginPath();
        ctx.arc(x, y, r + 4, 0, Math.PI * 2);
        ctx.strokeStyle = '#7C3AED';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    });
    
    ctx.globalAlpha = 1;
    
    // Continue animation loop
    rafRef.current = requestAnimationFrame(render);
  }, [width, height]);
  
  // Start render loop
  useEffect(() => {
    rafRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafRef.current);
  }, [render]);
  
  // Handle mouse interactions
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Find hovered bubble
    let hovered: string | null = null;
    // Check from top (larger bubbles on top)
    for (let i = nodesRef.current.length - 1; i >= 0; i--) {
      const node = nodesRef.current[i];
      if (node.opacity < 0.5 || node.x == null || node.y == null) continue;
      
      const dx = x - node.x;
      const dy = y - node.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist <= node.radius) {
        hovered = node.id;
        break;
      }
    }
    
    hoveredRef.current = hovered;
    canvas.style.cursor = hovered ? 'pointer' : 'default';
  }, []);
  
  const handleClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Find clicked bubble
    for (let i = nodesRef.current.length - 1; i >= 0; i--) {
      const node = nodesRef.current[i];
      if (node.opacity < 0.5 || node.x == null || node.y == null) continue;
      
      const dx = x - node.x;
      const dy = y - node.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist <= node.radius) {
        // Brief press animation
        node.radius *= 0.9;
        onCoinClick(node.coin);
        return;
      }
    }
  }, [onCoinClick]);
  
  // Helper: lighten color
  function lightenColor(color: string, percent: number): string {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.min(255, (num >> 16) + amt);
    const G = Math.min(255, ((num >> 8) & 0x00FF) + amt);
    const B = Math.min(255, (num & 0x0000FF) + amt);
    return `#${(0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1)}`;
  }
  
  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      onMouseMove={handleMouseMove}
      onClick={handleClick}
      style={{
        width: '100%',
        height: '100%',
        touchAction: 'none',
      }}
    />
  );
}
