import React, { Suspense, lazy } from 'react';
import ServiceObject, { objectName } from './ServiceObject';

const ObjectViewer = lazy(() => import('../three/ObjectViewer'));

// The still shows straight away and again if 3D can't load.
class Fallback extends React.Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.still : this.props.children;
  }
}

const LiveObject = ({ name, draggable, className = '' }) => {
  const still = <ServiceObject name={name} eager className="h-full w-full object-contain" />;
  return (
    <div className={className}>
      <Fallback still={still}>
        <Suspense fallback={still}>
          <ObjectViewer name={objectName(name)} draggable={draggable}>
            {still}
          </ObjectViewer>
        </Suspense>
      </Fallback>
    </div>
  );
};

export { Fallback };
export default LiveObject;
