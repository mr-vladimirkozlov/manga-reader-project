import Icon from '@/components/ui/icon';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import type { Title } from '@/data/titles';

const TitleCard = ({ title }: { title: Title }) => {
  return (
    <HoverCard openDelay={150} closeDelay={80}>
      <HoverCardTrigger asChild>
        <a href="#reader" className="group block">
          <div className="relative overflow-hidden rounded-lg border border-border">
            <img
              src={title.cover}
              alt={title.name}
              className="aspect-[3/4] w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <span className="absolute left-2 top-2 rounded bg-background/85 px-2 py-0.5 text-[11px] font-medium backdrop-blur">
              {title.type}
            </span>
            <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded bg-background/85 px-2 py-0.5 text-[11px] font-medium backdrop-blur">
              <Icon name="Star" size={11} className="fill-primary text-primary" />
              {title.rating}
            </span>
          </div>
          <h3 className="mt-2.5 font-medium leading-snug line-clamp-1 group-hover:text-primary transition-colors">
            {title.name}
          </h3>
          <p className="text-xs text-muted-foreground line-clamp-1">{title.original}</p>
        </a>
      </HoverCardTrigger>
      <HoverCardContent side="right" className="w-80 animate-scale-in">
        <div className="flex gap-3">
          <img src={title.cover} alt="" className="h-28 w-20 shrink-0 rounded object-cover" />
          <div className="min-w-0">
            <h4 className="font-display text-xl font-semibold leading-tight">{title.name}</h4>
            <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1 text-primary">
                <Icon name="Star" size={12} className="fill-current" /> {title.rating}
              </span>
              <span>·</span>
              <span>{title.year}</span>
              <span>·</span>
              <span>{title.status}</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {title.author} · {title.chapters} глав
            </p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {title.genres.map((g) => (
            <span key={g} className="rounded-full bg-secondary px-2 py-0.5 text-[11px] text-secondary-foreground">
              {g}
            </span>
          ))}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground line-clamp-4">
          {title.description}
        </p>
      </HoverCardContent>
    </HoverCard>
  );
};

export default TitleCard;
