import { Component, type ReactNode } from 'react';
import { Button } from '../components/primitives';
import { layout } from '../layouts';

/** Something broke while drawing: say so kindly and offer a reload (the save is untouched). */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className={layout.oops} role="alert">
        <p>앗, 잠깐 문제가 생겼어요.</p>
        <p>친구들과 저장된 기록은 그대로예요.</p>
        <Button onClick={() => location.reload()}>다시 열기</Button>
      </div>
    );
  }
}
