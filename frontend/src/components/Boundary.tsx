import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props { children: ReactNode; fallback: (msg: string, reset: () => void) => ReactNode }
interface State { message: string | null }

/** Error boundary dùng lại được.
 *
 *  Đặt quanh từng page và quanh canvas 3D, KHÔNG đặt một cái duy nhất quanh cả
 *  app: một lỗi WebGL không được phép làm biến mất thanh điều hướng và nút
 *  Clone ngay. */
export class Boundary extends Component<Props, State> {
  state: State = { message: null }

  static getDerivedStateFromError(err: unknown): State {
    return { message: err instanceof Error ? err.message : String(err) }
  }

  componentDidCatch(err: Error, info: ErrorInfo) {
    console.error('[ProductPlanner]', err, info.componentStack)
  }

  reset = () => this.setState({ message: null })

  render() {
    if (this.state.message !== null) {
      return this.props.fallback(this.state.message, this.reset)
    }
    return this.props.children
  }
}
