import {
  Component,
  Input,
  Output,
  EventEmitter,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  ChangeDetectionStrategy
} from '@angular/core';
import * as d3 from 'd3';

export interface BarChartData {
  label: string;
  count: number;
}

@Component({
  selector: 'app-bar-chart',
  standalone: true,
  templateUrl: './bar-chart.component.html',
  styleUrls: ['./bar-chart.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BarChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('chartContainer') container!: ElementRef<HTMLDivElement>;
  @Input() data: BarChartData[] = [];
  @Output() barClicked = new EventEmitter<string>();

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

    // Create tooltip div
    this.tooltip = d3.select(element)
      .append('div')
      .style('position', 'absolute')
      .style('background', 'rgba(0, 0, 0, 0.8)')
      .style('color', '#fff')
      .style('padding', '8px 12px')
      .style('border-radius', '4px')
      .style('font-size', '12px')
      .style('pointer-events', 'none')
      .style('opacity', '0')
      .style('transition', 'opacity 0.2s')
      .style('z-index', '10');

    // Create SVG
    this.svg = d3.select(element)
      .append('svg')
      .attr('width', '100%')
      .attr('height', '100%')
      .attr('role', 'img')
      .attr('aria-label', 'Bar chart showing response counts per question');

    this.updateChart();
  }

  private updateChart(): void {
    if (!this.container || !this.svg) {
      return;
    }

    const element = this.container.nativeElement;
    const width = element.clientWidth;
    const height = Math.max(element.clientHeight, 300);
    const margin = { top: 20, right: 20, bottom: 80, left: 50 };

    this.svg.attr('viewBox', `0 0 ${width} ${height}`);
    this.svg.selectAll('*').remove();

    if (!this.data || this.data.length === 0) {
      return;
    }

    const totalCount = this.data.reduce((sum, d) => sum + d.count, 0);

    const x = d3.scaleBand()
      .domain(this.data.map(d => d.label))
      .range([margin.left, width - margin.right])
      .padding(0.2);

    const y = d3.scaleLinear()
      .domain([0, d3.max(this.data, d => d.count) ?? 0])
      .nice()
      .range([height - margin.bottom, margin.top]);

    // X axis
    this.svg.append('g')
      .attr('transform', `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x))
      .selectAll('text')
      .attr('transform', 'rotate(-20)')
      .style('text-anchor', 'end')
      .style('font-size', '11px');

    // Y axis
    this.svg.append('g')
      .attr('transform', `translate(${margin.left},0)`)
      .call(d3.axisLeft(y).ticks(5));

    // Bars
    const tooltip = this.tooltip;
    const barClicked = this.barClicked;

    this.svg.selectAll<SVGRectElement, BarChartData>('.bar')
      .data(this.data)
      .enter()
      .append('rect')
      .attr('class', 'bar')
      .attr('x', d => x(d.label) ?? 0)
      .attr('y', d => y(d.count))
      .attr('width', x.bandwidth())
      .attr('height', d => height - margin.bottom - y(d.count))
      .attr('fill', '#3b82f6')
      .attr('rx', 3)
      .style('cursor', 'pointer')
      .on('click', (_event: MouseEvent, d: BarChartData) => {
        barClicked.emit(d.label);
      })
      .on('mouseover', function (_event: MouseEvent, d: BarChartData) {
        d3.select(this).attr('fill', '#2563eb');
        if (tooltip) {
          const percentage = totalCount > 0
            ? ((d.count / totalCount) * 100).toFixed(1)
            : '0.0';
          tooltip
            .html(`<strong>${d.label}</strong><br/>Count: ${d.count}<br/>Percentage: ${percentage}%`)
            .style('opacity', '1');
        }
      })
      .on('mousemove', function (event: MouseEvent) {
        if (tooltip) {
          const [mx, my] = d3.pointer(event, element);
          tooltip
            .style('left', `${mx + 10}px`)
            .style('top', `${my - 10}px`);
        }
      })
      .on('mouseout', function () {
        d3.select(this).attr('fill', '#3b82f6');
        if (tooltip) {
          tooltip.style('opacity', '0');
        }
      });
  }
}
