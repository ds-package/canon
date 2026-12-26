import { DialogPlayground } from '../../../components/DialogPlayground.jsx'
import { CheckboxPlayground, NumberFieldPlayground, RadioGroupPlayground, SelectPlayground, SwitchPlayground, TextAreaPlayground, TextFieldPlayground } from '../../../components/FormControlsPlayground.jsx'
import { notFound } from 'next/navigation'

import { ButtonPlayground, IconButtonPlayground } from '../../../components/ButtonPlayground.jsx'
import { FieldPlayground } from '../../../components/FieldPlayground.jsx'
import { BadgePlayground, BannerPlayground, SpinnerPlayground, ToastPlayground } from '../../../components/FeedbackPlayground.jsx'
import { MarkdownPage } from '../../../components/MarkdownPage.jsx'
import { SegmentedControlPlayground, TabsPlayground, ToggleButtonPlayground } from '../../../components/ChoicePlayground.jsx'
import { getDocument, getDocuments } from '../../../lib/docs.mjs'

import { MenuPlayground } from '../../../components/MenuPlayground.jsx'
import { PopoverPlayground } from '../../../components/PopoverPlayground.jsx'
import { AspectRatioPlayground, FormLayoutPlayground, GridPlayground, SectionPlayground } from '../../../components/LayoutPlayground.jsx'
import { HoverCardPlayground, MetadataListPlayground, ThumbnailPlayground, TimestampPlayground } from '../../../components/ContentDetailsPlayground.jsx'
import { HeadingPlayground, StackPlayground, TextPlayground } from '../../../components/PrimitivesPlayground.jsx'
import { TooltipPlayground } from '../../../components/TooltipPlayground.jsx'

import { CardPlayground, DividerPlayground, LinkPlayground, ListItemPlayground } from '../../../components/ContentPlayground.jsx'
import { AccordionPlayground, AvatarPlayground, BreadcrumbPlayground, SkeletonPlayground } from '../../../components/ContentNavigationPlayground.jsx'
import { ComboBoxPlayground, SliderPlayground, StepperPlayground, TagPlayground } from '../../../components/SelectionStepsPlayground.jsx'

import { EmptyStatePlayground, PaginationPlayground, ProgressBarPlayground, TablePlayground } from '../../../components/DataPlayground.jsx'
import { BlockquotePlayground, CodePlayground, KbdPlayground, StatusDotPlayground } from '../../../components/TypographyStatusPlayground.jsx'
import { ClickableCardPlayground, SelectableCardPlayground, SelectableCardGroupPlayground, InfoTipPlayground } from '../../../components/InteractiveCardPlayground.jsx'
import { OutlinePlayground, OverflowListPlayground, ToolbarPlayground } from '../../../components/NavigationGroupsPlayground.jsx'
import { AvatarGroupPlayground, ButtonGroupPlayground, ToggleButtonGroupPlayground, VisuallyHiddenPlayground } from '../../../components/GroupPlayground.jsx'

const playgrounds = {
  '/docs/components/dialog': DialogPlayground,
  '/docs/components/number-field': NumberFieldPlayground,
  '/docs/components/text-area': TextAreaPlayground,
  '/docs/components/text-field': TextFieldPlayground,
  '/docs/components/switch': SwitchPlayground,
  '/docs/components/select': SelectPlayground,
  '/docs/components/radio-group': RadioGroupPlayground,
  '/docs/components/checkbox': CheckboxPlayground,
  '/docs/components/blockquote': BlockquotePlayground,
  '/docs/components/code': CodePlayground,
  '/docs/components/kbd': KbdPlayground,
  '/docs/components/status-dot': StatusDotPlayground,
  '/docs/components/combo-box': ComboBoxPlayground,
  '/docs/components/slider': SliderPlayground,
  '/docs/components/stepper': StepperPlayground,
  '/docs/components/tag': TagPlayground,
  '/docs/components/thumbnail': ThumbnailPlayground,
  '/docs/components/timestamp': TimestampPlayground,
  '/docs/components/hover-card': HoverCardPlayground,
  '/docs/components/metadata-list': MetadataListPlayground,
  '/docs/components/outline': OutlinePlayground,
  '/docs/components/overflow-list': OverflowListPlayground,
  '/docs/components/toolbar': ToolbarPlayground,
  '/docs/components/avatar-group': AvatarGroupPlayground,
  '/docs/components/button-group': ButtonGroupPlayground,
  '/docs/components/clickable-card': ClickableCardPlayground,
  '/docs/components/info-tip': InfoTipPlayground,
  '/docs/components/selectable-card': SelectableCardPlayground,
  '/docs/components/selectable-card-group': SelectableCardGroupPlayground,
  '/docs/components/toggle-button-group': ToggleButtonGroupPlayground,
  '/docs/components/visually-hidden': VisuallyHiddenPlayground,
  '/docs/components/accordion': AccordionPlayground,
  '/docs/components/avatar': AvatarPlayground,
  '/docs/components/breadcrumb': BreadcrumbPlayground,
  '/docs/components/skeleton': SkeletonPlayground,
  '/docs/components/empty-state': EmptyStatePlayground,
  '/docs/components/pagination': PaginationPlayground,
  '/docs/components/progress-bar': ProgressBarPlayground,
  '/docs/components/table': TablePlayground,
  '/docs/components/link': LinkPlayground,
  '/docs/components/divider': DividerPlayground,
  '/docs/components/card': CardPlayground,
  '/docs/components/list-item': ListItemPlayground,
  '/docs/components/segmented-control': SegmentedControlPlayground,
  '/docs/components/tabs': TabsPlayground,
  '/docs/components/toggle-button': ToggleButtonPlayground,
  '/docs/components/heading': HeadingPlayground,
  '/docs/components/aspect-ratio': AspectRatioPlayground,
  '/docs/components/form-layout': FormLayoutPlayground,
  '/docs/components/grid': GridPlayground,
  '/docs/components/section': SectionPlayground,
  '/docs/components/stack': StackPlayground,
  '/docs/components/text': TextPlayground,
  '/docs/components/badge': BadgePlayground,
  '/docs/components/banner': BannerPlayground,
  '/docs/components/spinner': SpinnerPlayground,
  '/docs/components/toast-provider': ToastPlayground,
  '/docs/components/button': ButtonPlayground,
  '/docs/components/field': FieldPlayground,
  '/docs/components/icon-button': IconButtonPlayground,
  '/docs/components/menu': MenuPlayground,
  '/docs/components/popover': PopoverPlayground,
  '/docs/components/tooltip': TooltipPlayground,
}

export const dynamicParams = false

export async function generateStaticParams() {
  return (await getDocuments())
    .filter((document) => document.route.startsWith('/docs/'))
    .map((document) => ({ slug: document.route.replace(/^\/docs\/?/, '').split('/').filter(Boolean) }))
}

export async function generateMetadata({ params }) {
  const { slug = [] } = await params
  const document = await getDocument(`/docs${slug.length ? `/${slug.join('/')}` : ''}`)
  return document ? { title: `${document.title} · Canon` } : {}
}

export default async function DocumentPage({ params }) {
  const { slug = [] } = await params
  const document = await getDocument(`/docs${slug.length ? `/${slug.join('/')}` : ''}`)
  if (!document) notFound()
  const Playground = playgrounds[document.route]
  return (
    <>
      <MarkdownPage document={document} />
      {Playground && <Playground />}
    </>
  )
}
