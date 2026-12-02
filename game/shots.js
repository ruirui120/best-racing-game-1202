// These are replay stops on one drive. The driver reads the bend and the traffic through
// the same inputs as a human. The timing lights, pickups, finishing order and HUD run live.
function stageRacePhotograph(name,seed) {
  const race=new SoundRace(seed);
  if (name==='start') return {race,ambient:2.4};
  race.start();
  for(let frame=0;frame<60*150;frame++) {
    const command=readRacingLine(race.player,race,.956);
    race.step(1/60,command);race.events.length=0;
    if (name==='play' && race.player.distance>=Track.length*2-65) break;
    if (race.phase==='results') break;
  }
  if (name==='end' && race.phase==='results') {
    for (let frame=0;frame<26;frame++) race.step(1/60,{});
  }
  return {race,ambient:race.time+.8};
}
