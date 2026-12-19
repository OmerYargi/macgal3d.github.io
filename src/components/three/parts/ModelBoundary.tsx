"use client";

import { Component, type ReactNode } from "react";

/** Model dosyası yüklenemezse (ağ hatası, eksik dosya) sahne çökmez: `fallback` gösterilir. */
export class ModelBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
