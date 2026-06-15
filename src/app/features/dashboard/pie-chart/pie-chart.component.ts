import {
  Component,
  Input,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  ChangeDetectionStrategy
} from '@angular/core';
import * as d3 from 'd3';

export interface PieChartData {
  option: string;
  count: number;
  percentage: number;
}

@Component({
  selector: 'app-pie-chart',
  standalone: true,
  templateUrl: './pie-chart.component.html',
  styleUrls: ['./pie-chart.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PieChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('chartContainer') container!: ElementRef<HTMLDivElement>;
  @Input() data: PieChartData[] = [];

  private svg: d3.Selection<SVGSVGElement, unknown, null, undefined> | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private tooltip: d3.Selection<HTMLDivElement, unknown, null, undefined> | null = null;

  ngAfterViewInit(): void {
    this.createChart();
    this.resizeObserver = new ResizeObserver(() => this.updateChart());
    this.resizeObserver.observe(this.container.nativeElement);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] && this.svg) {
      this.updateChart();
    }
  }

  ngOnDestroy(): void {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
    if (this.tooltip) {
      this.tooltip.remove();
    }
  }

  private createChart(): void {
    const element = this.container.nativeElement;

    this.tooltip = d3.select(element)
      .append('div')
      .attr('class', 'pie-tooltip')
      .style('position', 'absolute')
      .style('background', 'rgba(0, 0, 0, 0.85)')
      .style('color', '#fff')
      .style('padding', '8px 12px')
      .style('border-radius', '4px')
      .style('font-size', '12px')
      .style('pointer-events', 'none')
      .style('opacity', '0')
      .style('transition', 'opacity 0.2s')
      .style('z-index', '10');

    this.svg = d3.select(element)
      .append('svg')
      .attr('aria-hidden', 'true');

    this.updateChart();
  }

  private updateChart(): void {
    if (!this.container || !this.svg || !this.tooltip) {
      return;
    }

    const element = this.container.nativeElement;
    const width = element.clientWidth || 300;
    const height = Math.max(element.clientHeight, 300);
    const radius = Math.min(width, height) / 2 - 40;

    this.svg
      .attr('width', width)
      .attr('height', height)
      .attr('viewBox', `0 0 ${width} ${height}`);

    this.svg.selectAll('*').remove();

    if (!this.data || this.data.length === 0) {
      return;
    }

    const g = this.svg.append('g')
      .attr('transform', `translate(${width / 2},${height / 2})`);

    const colorScale = d3.scaleOrdinal<string>()
      .domain(this.data.map(d => d.option))
      .range(d3.schemeCategory10);

    const pie = d3.pie<PieChartData>()
      .value(d => d.count)
      .sort(null);

    const arc = d3.arc<d3.PieArcDatum<PieChartData>>()
      .innerRadius(0)
      .outerRadius(radius);

    const arcHover = d3.arc<d3.PieArcDatum<PieChartData>>()
      .innerRadius(0)
      .outerRadius(radius + 8);

    const tooltip = this.tooltip;

    const arcs = g.selectAll<SVGGElement, d3.PieArcDatum<PieChartData>>('.arc')
      .data(pie(this.data))
      .enter()
      .append('g')
      .attr('class', 'arc');

    arcs.append('path')
      .attr('fill', d => colorScale(d.data.option))
      .attr('stroke', '#fff')
      .attr('stroke-width', 2)
      .style('cursor', 'pointer')
      .transition()
      .duration(600)
      .attrTween('d', function (d) {
        const interpolate = d3.interpolate({ startAngle: 0, endAngle: 0 }, d);
        return function (t) {
          return arc(interpolate(t) as d3.PieArcDatum<PieChartData>) || '';
        };
      });

    // Re-select paths after transition to attach event listeners
    arcs.select<SVGPathElement>('path')
      .on('mouseover', function (event: MouseEvent, d: d3.PieArcDatum<PieChartData>) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('d', arcHover(d) || '');

        tooltip
          .html(
            `<strong>${d.data.option}</strong><br/>` +
            `Count: ${d.data.count}<br/>` +
            `Percentage: ${d.data.percentage.toFixed(1)}%`
          )
          .style('opacity', '1');
      })
      .on('mousemove', function (event: MouseEvent) {
        const [mx, my] = d3.pointer(event, element);
        tooltip
          .style('left', `${mx + 10}px`)
          .style('top', `${my - 10}px`);
      })
      .on('mouseout', function (event: MouseEvent, d: d3.PieArcDatum<PieChartData>) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('d', arc(d) || '');

        tooltip.style('opacity', '0');
      });

    // Labels for slices with enough space
    arcs.append('text')
      .attr('transform', d => `translate(${arc.centroid(d)})`)
      .attr('text-anchor', 'middle')
      .attr('font-size', '11px')
      .attr('fill', '#fff')
      .style('pointer-events', 'none')
      .text(d => {
        // Only show label if arc angle is wide enough
        const angle = d.endAngle - d.startAngle;
        return angle > 0.3 ? d.data.option : '';
      });
  }
}
