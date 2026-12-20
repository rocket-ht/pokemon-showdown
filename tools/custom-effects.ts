/**
 * Compiles declarative BattleEffect JSON specs (shared by custom Held Items and Abilities)
 * into Pokémon Showdown hook callbacks without modifying any upstream simulator files.
 */

import { toID } from '../sim/dex';

export interface EffectConditionSpec {
	moveType?: string;
	belowHpPercent?: number;
	weather?: string;
	terrain?: string;
	status?: string;
	contactOnly?: boolean;
}

export interface BattleEffectSpec {
	trigger: 'ON_SWITCH_IN' | 'ON_ATTACK' | 'ON_DEFEND' | 'ON_CONTACT' | 'ON_TURN_END' | 'PASSIVE';
	condition?: EffectConditionSpec;
	action:
		'MULTIPLY_POWER' | 'MULTIPLY_STAT' | 'IMMUNE_TO_TYPE' | 'IMMUNE_AND_HEAL' |
		'IMMUNE_TO_STATUS' | 'HEAL_PERCENT' | 'DAMAGE_PERCENT' | 'APPLY_STATUS' |
		'MODIFY_BOOSTS' | 'SET_WEATHER' | 'SET_TERRAIN';
	target?: 'SELF' | 'FOE';
	chance?: number;
	multiplier?: number;
	percent?: number;
	stat?: 'atk' | 'def' | 'spa' | 'spd' | 'spe';
	effectStatus?: string;
	effectWeather?: string;
	effectTerrain?: string;
	boosts?: Record<string, number>;
	consumeItem?: boolean;
}

function matchesCondition(
	battle: any,
	holder: any,
	move: any,
	cond?: EffectConditionSpec,
	requireContact = false
): boolean {
	if (requireContact && !move?.flags?.contact) return false;
	if (!cond) return true;
	if (cond.contactOnly && !move?.flags?.contact) return false;
	if (cond.moveType && toID(move?.type) !== toID(cond.moveType)) return false;
	if (typeof cond.belowHpPercent === 'number') {
		if (holder.hp * 100 > holder.maxhp * cond.belowHpPercent) return false;
	}
	if (cond.weather && !battle.field.isWeather(toID(cond.weather))) return false;
	if (cond.terrain && !battle.field.isTerrain(toID(cond.terrain))) return false;
	if (cond.status && holder.status !== toID(cond.status)) return false;
	return true;
}

function passesChance(battle: any, chance?: number): boolean {
	if (chance === undefined || chance >= 100) return true;
	if (chance <= 0) return false;
	return battle.randomChance(chance, 100);
}

function executeSideEffect(battle: any, holder: any, opponent: any, effect: BattleEffectSpec) {
	if (!passesChance(battle, effect.chance)) return;
	const recipient = effect.target === 'FOE' ? opponent : holder;
	let triggered = false;

	switch (effect.action) {
	case 'HEAL_PERCENT':
		if (recipient && typeof effect.percent === 'number' && recipient.hp < recipient.maxhp) {
			const amount = Math.max(1, Math.floor(recipient.maxhp * (effect.percent / 100)));
			battle.heal(amount, recipient, holder);
			triggered = true;
		}
		break;
	case 'DAMAGE_PERCENT':
		if (recipient && typeof effect.percent === 'number' && !recipient.fainted) {
			const amount = Math.max(1, Math.floor(recipient.maxhp * (effect.percent / 100)));
			battle.damage(amount, recipient, holder);
			triggered = true;
		}
		break;
	case 'APPLY_STATUS':
		if (recipient && effect.effectStatus) {
			recipient.trySetStatus(toID(effect.effectStatus), holder);
			triggered = true;
		}
		break;
	case 'MODIFY_BOOSTS':
		if (recipient && effect.boosts) {
			battle.boost(effect.boosts, recipient, holder);
			triggered = true;
		}
		break;
	case 'SET_WEATHER':
		if (effect.effectWeather) {
			battle.field.setWeather(toID(effect.effectWeather), holder);
			triggered = true;
		}
		break;
	case 'SET_TERRAIN':
		if (effect.effectTerrain) {
			battle.field.setTerrain(toID(effect.effectTerrain), holder);
			triggered = true;
		}
		break;
	default:
		break;
	}

	if (triggered && effect.consumeItem && typeof holder.useItem === 'function') {
		holder.useItem();
	}
}

export function compileBattleEffects(effects: BattleEffectSpec[]): Record<string, any> {
	if (!effects.length) return {};

	const hooks: Record<string, any> = {};

	const switchIn = effects.filter(e => e.trigger === 'ON_SWITCH_IN');
	if (switchIn.length) {
		hooks.onStart = function (this: any, pokemon: any) {
			const foe = pokemon.side?.foe?.active?.[0] ?? null;
			for (const effect of switchIn) {
				if (matchesCondition(this, pokemon, null, effect.condition)) {
					executeSideEffect(this, pokemon, foe, effect);
				}
			}
		};
	}

	const turnEnd = effects.filter(e => e.trigger === 'ON_TURN_END');
	if (turnEnd.length) {
		hooks.onResidualOrder = 5;
		hooks.onResidualSubOrder = 4;
		hooks.onResidual = function (this: any, pokemon: any) {
			const foe = pokemon.side?.foe?.active?.[0] ?? null;
			for (const effect of turnEnd) {
				if (matchesCondition(this, pokemon, null, effect.condition)) {
					executeSideEffect(this, pokemon, foe, effect);
				}
			}
		};
	}

	const powerBoosts = effects.filter(
		e => (e.trigger === 'ON_ATTACK' || e.trigger === 'PASSIVE') && e.action === 'MULTIPLY_POWER'
	);
	if (powerBoosts.length) {
		hooks.onBasePower = function (this: any, basePower: number, source: any, _target: any, move: any) {
			let result = basePower;
			for (const effect of powerBoosts) {
				if (typeof effect.multiplier === 'number' &&
					matchesCondition(this, source, move, effect.condition) &&
					passesChance(this, effect.chance)) {
					result = this.chainModify(effect.multiplier);
					if (effect.consumeItem && typeof source.useItem === 'function') source.useItem();
				}
			}
			return result;
		};
	}

	const statModifiers = effects.filter(e => e.action === 'MULTIPLY_STAT' && e.stat && e.multiplier);
	const statHookNames: Record<string, string> = {
		atk: 'onModifyAtk',
		def: 'onModifyDef',
		spa: 'onModifySpA',
		spd: 'onModifySpD',
		spe: 'onModifySpe',
	};
	for (const [statKey, hookName] of Object.entries(statHookNames)) {
		const matching = statModifiers.filter(e => e.stat === statKey);
		if (matching.length) {
			hooks[hookName] = function (this: any, statValue: number, pokemon: any, _target: any, move: any) {
				let modified = statValue;
				for (const effect of matching) {
					if (typeof effect.multiplier === 'number' &&
						matchesCondition(this, pokemon, move, effect.condition)) {
						modified = this.chainModify(effect.multiplier);
					}
				}
				return modified;
			};
		}
	}

	const typeImmunities = effects.filter(
		e => (e.trigger === 'ON_DEFEND' || e.trigger === 'PASSIVE') &&
			(e.action === 'IMMUNE_TO_TYPE' || e.action === 'IMMUNE_AND_HEAL')
	);
	if (typeImmunities.length) {
		hooks.onTryHit = function (this: any, target: any, source: any, move: any) {
			if (target === source) return;
			for (const effect of typeImmunities) {
				if (matchesCondition(this, target, move, effect.condition)) {
					if (effect.action === 'IMMUNE_AND_HEAL' && typeof effect.percent === 'number') {
						const amount = Math.max(1, Math.floor(target.maxhp * (effect.percent / 100)));
						this.heal(amount, target);
					}
					if (effect.consumeItem && typeof target.useItem === 'function') target.useItem();
					return null;
				}
			}
		};
	}

	const onHitEffects = effects.filter(
		e => (e.trigger === 'ON_CONTACT' || e.trigger === 'ON_DEFEND') &&
			e.action !== 'IMMUNE_TO_TYPE' && e.action !== 'IMMUNE_AND_HEAL' &&
			e.action !== 'MULTIPLY_POWER' && e.action !== 'MULTIPLY_STAT'
	);
	if (onHitEffects.length) {
		hooks.onDamagingHit = function (this: any, _damage: number, target: any, source: any, move: any) {
			for (const effect of onHitEffects) {
				const requireContact = effect.trigger === 'ON_CONTACT';
				if (matchesCondition(this, target, move, effect.condition, requireContact)) {
					executeSideEffect(this, target, source, effect);
				}
			}
		};
	}

	const statusImmunities = effects.filter(e => e.action === 'IMMUNE_TO_STATUS' && e.effectStatus);
	if (statusImmunities.length) {
		hooks.onSetStatus = function (this: any, status: any, target: any) {
			for (const effect of statusImmunities) {
				if (status?.id === toID(effect.effectStatus) &&
					matchesCondition(this, target, null, effect.condition)) {
					if (effect.consumeItem && typeof target.useItem === 'function') target.useItem();
					return false;
				}
			}
		};
	}

	return hooks;
}
