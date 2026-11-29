import { expect, type Page } from '@playwright/test';
import { PerspectiveCamera, Vector3 } from 'three';

export function canvas(page: Page) {
  return page.getByLabel('Interactive 3D colony map');
}

export async function cameraPosition(page: Page) {
  await expect(canvas(page)).toHaveAttribute('data-camera-target', /,/);
  const view = await canvas(page).evaluate((element) => ({
    position: element.dataset.cameraPosition!.split(',').map(Number),
    target: element.dataset.cameraTarget!.split(',').map(Number),
  }));
  return {
    position: new Vector3(...view.position),
    target: new Vector3(...view.target),
  };
}

export async function screenPoint(
  page: Page,
  tile: { x: number; y: number },
  offset = 0,
) {
  const view = await cameraPosition(page);
  const box = await canvas(page).boundingBox();
  if (!box) throw new Error('No 3D canvas');
  const camera = new PerspectiveCamera(45, box.width / box.height, 0.12, 110);
  camera.position.copy(view.position);
  camera.lookAt(view.target);
  camera.updateMatrixWorld();
  const point = new Vector3(tile.x, view.target.y + offset, tile.y).project(
    camera,
  );
  return {
    x: box.x + ((point.x + 1) * box.width) / 2,
    y: box.y + ((1 - point.y) * box.height) / 2,
  };
}
