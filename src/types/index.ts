export type ElementType = 'text' | 'image' | 'shape' | 'ai-graphic' | 'section'

export interface BaseElement {
  id: string
  type: ElementType
  x: number
  y: number
  width: number
  height: number
  zIndex: number
  visible?: boolean   // For toggleable layers
}

export interface TextElement extends BaseElement {
  type: 'text'
  content: string
  style?: {
    fontSize?: number
    fontWeight?: number
    color?: string
    fontFamily?: string
    textAlign?: 'left' | 'center' | 'right'
    backgroundColor?: string
    textShadow?: string
  }
}

export interface ImageElement extends BaseElement {
  type: 'image'
  src: string
  opacity?: number
  objectFit?: 'cover' | 'contain' | 'fill'
}

export interface ShapeElement extends BaseElement {
  type: 'shape'
  color: string
  shapeType?: 'rect' | 'rounded' | 'circle'
}

export type DesignElement = TextElement | ImageElement | ShapeElement

export interface CanvasPreset {
  id: 'instagram' | 'youtube' | 'twitter' | 'slide'
  name: string
  width: number
  height: number
  displayWidth: number
  displayHeight: number
}

export interface CanvasBackground {
  type: 'solid' | 'gradient' | 'image' | 'transparent'
  color?: string
  gradient?: string
  image?: string | null
  opacity: number
}
