import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, inject, input } from '@angular/core';
import {
  Activity, ArrowDown, ArrowDownLeft, ArrowLeft, ArrowLeftRight, ArrowRight, ArrowUp, ArrowUpDown, ArrowUpRight, AtSign, Award,
  BadgeCheck, Ban, Banknote, Bell, BookOpen, Bot, Building, Calculator, Calendar, CalendarClock, Camera, Car, ChartColumn,
  ChartLine, ChartPie, Check, CheckCheck, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, CircleCheck, CircleCheckBig,
  CircleExclamationPoint, CirclePlay, CircleQuestionMark, CircleUser, CircleX, Clapperboard, Clock, ClockArrowLeft, Coins,
  Command, Contact, Copy, CreditCard, Crown, Download, Droplets, Ellipsis, ExternalLink, Eye, EyeOff, FaceSlightlySmiling,
  FileDown, FileText, FingerprintPattern, Flame, Fuel, Funnel, Gem, Gift, Globe, GraduationCap, HandCoins, Hash, Headphones,
  HeartPulse, House, IndianRupee, Info, KeyRound, Keyboard, Landmark, Languages, Laptop, Layers, LayoutDashboard, LifeBuoy,
  Lightbulb, Link, Lock, LockKeyhole, LogIn, LogOut, Mail, MapPin, Menu, MessageCircle, Mic, Minus, Monitor, Moon, Nfc,
  PanelLeftClose, PanelLeftOpen, Pencil, Percent, Phone, PiggyBank, Plane, Plus, Power, Printer, QrCode, Receipt, RefreshCw,
  Repeat, Rocket, RotateCcw, ScanFace, ScanLine, Search, Send, SendHorizontal, Settings, Share2, Shield, ShieldCheck,
  ShoppingBag, ShoppingBasket, SlidersHorizontal, Smartphone, Snowflake, Sparkles, Star, Store, Sun, Target, ThumbsDown,
  ThumbsUp, Trash, TrendingDown, TrendingUp, TriangleExclamationPoint, Tv, User, UserPlus, UserRound, Users, Utensils,
  Vault, Wallet, WalletCards, WandSparkles, Wifi, X, Zap, Compass, CornerDownLeft, BellRing, PartyPopper, Hand, BadgePercent,
  Inbox, ShieldAlert, Megaphone,
} from 'lucide';

type IconNode = [tag: string, attrs: Record<string, string | number | undefined>][];

/** Kebab-case name → Lucide icon node. Only registered icons are bundled. */
const ICONS: Record<string, IconNode> = {
  activity: Activity, 'arrow-down': ArrowDown, 'arrow-down-left': ArrowDownLeft, 'arrow-left': ArrowLeft,
  'arrow-left-right': ArrowLeftRight, 'arrow-right': ArrowRight, 'arrow-up': ArrowUp, 'arrow-up-down': ArrowUpDown,
  'arrow-up-right': ArrowUpRight, 'at-sign': AtSign, award: Award, 'badge-check': BadgeCheck, ban: Ban, banknote: Banknote,
  bell: Bell, 'book-open': BookOpen, bot: Bot, building: Building, calculator: Calculator, calendar: Calendar,
  'calendar-clock': CalendarClock, camera: Camera, car: Car, 'chart-column': ChartColumn, 'chart-line': ChartLine,
  'chart-pie': ChartPie, check: Check, 'check-check': CheckCheck, 'chevron-down': ChevronDown, 'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight, 'chevron-up': ChevronUp, 'circle-check': CircleCheck, 'circle-check-big': CircleCheckBig,
  'circle-alert': CircleExclamationPoint, 'circle-play': CirclePlay, 'circle-help': CircleQuestionMark, 'circle-user': CircleUser,
  'circle-x': CircleX, clapperboard: Clapperboard, clock: Clock, history: ClockArrowLeft, coins: Coins, command: Command,
  contact: Contact, copy: Copy, 'credit-card': CreditCard, crown: Crown, download: Download, droplets: Droplets,
  ellipsis: Ellipsis, 'external-link': ExternalLink, eye: Eye, 'eye-off': EyeOff, smile: FaceSlightlySmiling,
  'file-down': FileDown, 'file-text': FileText, fingerprint: FingerprintPattern, flame: Flame, fuel: Fuel, filter: Funnel,
  gem: Gem, gift: Gift, globe: Globe, 'graduation-cap': GraduationCap, 'hand-coins': HandCoins, hash: Hash,
  headphones: Headphones, 'heart-pulse': HeartPulse, house: House, 'indian-rupee': IndianRupee, info: Info,
  'key-round': KeyRound, keyboard: Keyboard, landmark: Landmark, languages: Languages, laptop: Laptop, layers: Layers,
  'layout-dashboard': LayoutDashboard, 'life-buoy': LifeBuoy, lightbulb: Lightbulb, link: Link, lock: Lock,
  'lock-keyhole': LockKeyhole, 'log-in': LogIn, 'log-out': LogOut, mail: Mail, 'map-pin': MapPin, menu: Menu,
  'message-circle': MessageCircle, mic: Mic, minus: Minus, monitor: Monitor, moon: Moon, nfc: Nfc,
  'panel-left-close': PanelLeftClose, 'panel-left-open': PanelLeftOpen, pencil: Pencil, percent: Percent, phone: Phone,
  'piggy-bank': PiggyBank, plane: Plane, plus: Plus, power: Power, printer: Printer, 'qr-code': QrCode, receipt: Receipt,
  'refresh-cw': RefreshCw, repeat: Repeat, rocket: Rocket, 'rotate-ccw': RotateCcw, 'scan-face': ScanFace,
  'scan-line': ScanLine, search: Search, send: Send, 'send-horizontal': SendHorizontal, settings: Settings, share: Share2,
  shield: Shield, 'shield-check': ShieldCheck, 'shopping-bag': ShoppingBag, 'shopping-basket': ShoppingBasket,
  sliders: SlidersHorizontal, smartphone: Smartphone, snowflake: Snowflake, sparkles: Sparkles, star: Star, store: Store,
  sun: Sun, target: Target, 'thumbs-down': ThumbsDown, 'thumbs-up': ThumbsUp, trash: Trash, 'trending-down': TrendingDown,
  'trending-up': TrendingUp, 'triangle-alert': TriangleExclamationPoint, tv: Tv, user: User, 'user-plus': UserPlus,
  'user-round': UserRound, users: Users, utensils: Utensils, vault: Vault, wallet: Wallet, 'wallet-cards': WalletCards,
  'wand-sparkles': WandSparkles, wifi: Wifi, x: X, zap: Zap, compass: Compass, 'corner-down-left': CornerDownLeft,
  'bell-ring': BellRing, 'party-popper': PartyPopper, hand: Hand, 'badge-percent': BadgePercent, inbox: Inbox,
  'shield-alert': ShieldAlert, megaphone: Megaphone,
};

const SVG_NS = 'http://www.w3.org/2000/svg';

@Component({
  selector: 'nx-icon',
  template: `<svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    [attr.width]="size()"
    [attr.height]="size()"
    [attr.stroke-width]="stroke()"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  ></svg>`,
  styles: `
    :host {
      display: inline-flex;
      line-height: 0;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Icon {
  readonly name = input.required<string>();
  readonly size = input<number>(20);
  readonly stroke = input<number>(1.8);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    afterRenderEffect(() => {
      const svg = this.host.nativeElement.querySelector('svg');
      if (!svg) return;
      const node = ICONS[this.name()];
      svg.replaceChildren();
      if (!node) {
        console.warn(`[nx-icon] Unknown icon "${this.name()}"`);
        return;
      }
      for (const [tag, attrs] of node) {
        const el = document.createElementNS(SVG_NS, tag);
        for (const [k, v] of Object.entries(attrs)) if (v !== undefined) el.setAttribute(k, String(v));
        svg.appendChild(el);
      }
    });
  }
}
