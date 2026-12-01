import React from 'react';
import {Composition, Still} from 'remotion';
import {Film} from './film/Film';
import {ENV_STILLS} from './design/EnvironmentSheets';
import {KS_STILLS} from './design/KeySceneSheets';
import {THUMBS} from './thumbs/Thumbnails';
import {CastLineup, Turnaround, ExpressionSheet, MouthChart, PoseSheet, PropSheet, MinorCast} from './design/CharacterSheets';

export const FPS = 30;
export const DURATION_FRAMES = 26610; // ceil(886.99 s * 30)

const T = (id: string, code: string, outfit?: string) => () => <Turnaround id={id} code={code} outfit={outfit} />;
const E = (id: string, code: string, list?: string[]) => () => <ExpressionSheet id={id} code={code} list={list} />;

export const DESIGN_STILLS: {id: string; component: React.FC}[] = [
  {id: 'CD01-cast-lineup', component: CastLineup},
  {id: 'CD02-mithu-turnaround-school', component: T('mithu', 'CD02', 'school')},
  {id: 'CD03-mithu-turnaround-shop', component: T('mithu', 'CD03', 'shop')},
  {id: 'CD04-mithu-expressions', component: E('mithu', 'CD04')},
  {id: 'CD05-rehana-turnaround', component: T('rehana', 'CD05')},
  {id: 'CD06-rehana-expressions', component: E('rehana', 'CD06')},
  {id: 'CD07-classsir-turnaround', component: T('class_sir', 'CD07')},
  {id: 'CD08-classsir-expressions', component: E('class_sir', 'CD08', ['neutral', 'happy', 'sad', 'angry', 'worried', 'surprised', 'embarrassed', 'crying', 'tired', 'determined', 'ashamed', 'proud'])},
  {id: 'CD09-headsir-turnaround', component: T('head_sir', 'CD09')},
  {id: 'CD10-hashem-turnaround', component: T('hashem', 'CD10')},
  {id: 'CD11-naim-turnaround', component: T('naim', 'CD11')},
  {id: 'CD12-mou-turnaround', component: T('mou', 'CD12')},
  {id: 'CD13-secondary-cast', component: MinorCast},
  {id: 'CD14-supporting-expressions', component: E('head_sir', 'CD14', ['neutral', 'happy', 'sad', 'angry', 'worried', 'surprised'])},
  {id: 'CD15-mouth-chart', component: MouthChart},
  {id: 'CD16-pose-sheet', component: PoseSheet},
  {id: 'CD17-props-continuity', component: PropSheet},
];

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Main" component={Film} durationInFrames={DURATION_FRAMES} fps={FPS} width={1920} height={1080} />
    {[...DESIGN_STILLS, ...ENV_STILLS, ...KS_STILLS].map((s) => (
      <Still key={s.id} id={s.id} component={s.component} width={1920} height={1080} />
    ))}
    {THUMBS.map((s) => (
      <Still key={s.id} id={s.id} component={s.component} width={1280} height={720} />
    ))}
  </>
);
