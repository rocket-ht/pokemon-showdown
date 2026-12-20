/**
 * Compiles declarative BattleEffect JSON specs (shared by custom Held Items and Abilities)
 * into Pokémon Showdown hook callbacks without modifying any upstream simulator files.
 */

import { toID } from '../sim/dex';

export interface EffectConditionSpec {
	moveType?: string;
	moveCategory?: 'Physical' | 'Special' | 'Status';
	moveFlag?: string;
	holderSpecies?: string;
	holderType?: string;
	notHolderType?: string;
	canEvolve?: boolean;
	maxBasePower?: number;
	foeType?: string;
	groundedFoeOnly?: boolean;
	superEffective?: boolean;
	fullHpOnly?: boolean;
	belowHpPercent?: number;
	weather?: string;
	terrain?: string;
	status?: string;
	volatileStatus?: string;
	foeStatus?: string;
	contactOnly?: boolean;
}

export interface BattleEffectSpec {
	trigger:
		'ON_SWITCH_IN' | 'ON_SWITCH_OUT' | 'ON_ATTACK' | 'ON_AFTER_ATTACK' |
		'ON_DEFEND' | 'ON_CONTACT' | 'ON_KO' | 'ON_FAINT' | 'ON_FLINCH' |
		'ON_STAT_DROP' | 'ON_HP_DROP' | 'ON_ZERO_PP' | 'ON_TURN_END' | 'PASSIVE';
	condition?: EffectConditionSpec;
	action:
		'MULTIPLY_POWER' | 'MULTIPLY_STAT' | 'MULTIPLY_ACCURACY' | 'MULTIPLY_STAB' |
		'MULTIPLY_SECONDARY_CHANCE' | 'MULTIPLY_BOOSTS' | 'INVERT_BOOSTS' |
		'MODIFY_CRIT_RATIO' | 'MODIFY_PRIORITY' | 'CHANGE_MOVE_TYPE' |
		'IGNORE_ABILITY_ON_ATTACK' | 'IGNORE_SCREENS_ON_ATTACK' |
		'REMOVE_CONTACT_ON_ATTACK' | 'DISABLE_STATUS_MOVES' | 'BLOCK_PRIORITY_MOVES' |
		'SURVIVE_KO' | 'TRAP_FOE' | 'IMMUNE_TO_TYPE' | 'IMMUNE_TO_MOVE' |
		'IMMUNE_AND_HEAL' | 'IMMUNE_TO_STATUS' | 'IMMUNE_TO_VOLATILE' |
		'IMMUNE_TO_CRIT' | 'IMMUNE_TO_INDIRECT_DAMAGE' | 'IMMUNE_TO_SECONDARY' |
		'IMMUNE_TO_TRAP' | 'ONLY_SUPER_EFFECTIVE_HITS' | 'PREVENT_STAT_DROP' |
		'HEAL_PERCENT' | 'HEAL_FLAT' | 'HEAL_PERCENT_OF_DAMAGE' | 'DAMAGE_PERCENT' |
		'APPLY_STATUS' | 'CURE_STATUS' | 'APPLY_VOLATILE' | 'CURE_VOLATILE' |
		'RESTORE_PP' | 'BOOST_BEST_STAT' | 'MODIFY_BOOSTS' | 'SET_WEATHER' | 'SET_TERRAIN';
	target?: 'SELF' | 'FOE';
	chance?: number;
	multiplier?: number;
	percent?: number;
	flatAmount?: number;
	stat?: 'atk' | 'def' | 'spa' | 'spd' | 'spe' | 'accuracy' | 'evasion';
	effectType?: string;
	effectStatus?: string;
	effectVolatile?: string;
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
	requireContact = false,
	defender?: any
): boolean {
	if (requireContact && !move?.flags?.contact) return false;
	if (!cond) return true;
	if (cond.contactOnly && !move?.flags?.contact) return false;
	if (cond.moveType && toID(move?.type) !== toID(cond.moveType)) return false;
	if (cond.moveCategory && move?.category !== cond.moveCategory) return false;
	if (cond.moveFlag && !move?.flags?.[cond.moveFlag]) return false;
	if (cond.holderSpecies) {
		const spId = toID(holder?.baseSpecies?.baseSpecies ?? holder?.species?.name ?? '');
		const formId = toID(holder?.species?.name ?? '');
		const expected = toID(cond.holderSpecies);
		if (spId !== expected && formId !== expected) return false;
	}
	if (cond.holderType) {
		if (!holder || typeof holder.hasType !== 'function' || !holder.hasType(cond.holderType)) return false;
	}
	if (cond.notHolderType) {
		if (holder && typeof holder.hasType === 'function' && holder.hasType(cond.notHolderType)) return false;
	}
	if (cond.canEvolve) {
		const evos = holder?.baseSpecies?.evos ?? holder?.species?.evos;
		if (!Array.isArray(evos) || evos.length === 0) return false;
	}
	if (typeof cond.maxBasePower === 'number') {
		if (!move || typeof move.basePower !== 'number' || move.basePower <= 0 || move.basePower > cond.maxBasePower) {
			return false;
		}
	}
	if (cond.foeType) {
		const foe = defender ?? holder?.side?.foe?.active?.[0];
		if (!foe || typeof foe.hasType !== 'function' || !foe.hasType(cond.foeType)) return false;
	}
	if (cond.groundedFoeOnly) {
		const foe = defender ?? holder?.side?.foe?.active?.[0];
		if (!foe || typeof foe.isGrounded !== 'function' || !foe.isGrounded()) return false;
	}
	if (cond.superEffective) {
		const effTarget = defender ?? holder;
		if (!move || !effTarget) return false;
		const hitMod = effTarget.getMoveHitData?.(move)?.typeMod;
		const isSuper = typeof hitMod === 'number' ?
			hitMod > 0 :
			battle.dex.getEffectiveness(move.type, effTarget) > 0;
		if (!isSuper) return false;
	}
	if (cond.fullHpOnly && holder.hp < holder.maxhp) return false;
	if (typeof cond.belowHpPercent === 'number') {
		if (holder.hp * 100 > holder.maxhp * cond.belowHpPercent) return false;
	}
	if (cond.weather && !battle.field.isWeather(toID(cond.weather))) return false;
	if (cond.terrain && !battle.field.isTerrain(toID(cond.terrain))) return false;
	if (cond.status && holder.status !== toID(cond.status)) return false;
	if (cond.volatileStatus && !holder?.volatiles?.[toID(cond.volatileStatus)]) return false;
	if (cond.foeStatus) {
		const foe = defender ?? holder?.side?.foe?.active?.[0];
		if (!foe || foe.status !== toID(cond.foeStatus)) return false;
	}
	return true;
}

function passesChance(battle: any, chance?: number): boolean {
	if (chance === undefined || chance >= 100) return true;
	if (chance <= 0) return false;
	return battle.randomChance(chance, 100);
}

function executeSideEffect(
	battle: any,
	holder: any,
	opponent: any,
	effect: BattleEffectSpec,
	lastDamage = 0
) {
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
	case 'HEAL_FLAT':
		if (recipient && typeof effect.flatAmount === 'number' && recipient.hp < recipient.maxhp) {
			battle.heal(effect.flatAmount, recipient, holder);
			triggered = true;
		}
		break;
	case 'HEAL_PERCENT_OF_DAMAGE':
		if (recipient && typeof effect.percent === 'number' && lastDamage > 0 && recipient.hp < recipient.maxhp) {
			const amount = Math.max(1, Math.floor(lastDamage * (effect.percent / 100)));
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
	case 'CURE_STATUS':
		if (recipient?.status) {
			if (!effect.effectStatus || recipient.status === toID(effect.effectStatus)) {
				recipient.cureStatus();
				triggered = true;
			}
		}
		break;
	case 'APPLY_VOLATILE':
		if (recipient && !recipient.fainted && effect.effectVolatile) {
			if (recipient.addVolatile(toID(effect.effectVolatile), holder)) {
				triggered = true;
			}
		}
		break;
	case 'CURE_VOLATILE':
		if (recipient) {
			if (effect.effectVolatile) {
				if (recipient.removeVolatile(toID(effect.effectVolatile))) triggered = true;
			} else {
				const mental = ['attract', 'taunt', 'encore', 'torment', 'disable', 'healblock'];
				for (const v of mental) {
					if (recipient.removeVolatile(v)) triggered = true;
				}
			}
		}
		break;
	case 'RESTORE_PP':
		if (recipient && typeof effect.flatAmount === 'number') {
			const emptySlot = recipient.moveSlots?.find((s: any) => s.pp === 0);
			if (emptySlot) {
				emptySlot.pp = Math.min(emptySlot.maxpp, emptySlot.pp + effect.flatAmount);
				battle.add('-activate', recipient, 'item: ' + holder.getItem()?.name, emptySlot.move);
				triggered = true;
			}
		}
		break;
	case 'BOOST_BEST_STAT':
		if (recipient && typeof recipient.getBestStat === 'function') {
			const best = recipient.getBestStat(true, true);
			battle.boost({ [best]: effect.flatAmount ?? 1 }, recipient, holder);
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
				if (matchesCondition(this, pokemon, null, effect.condition, false, foe)) {
					executeSideEffect(this, pokemon, foe, effect);
				}
			}
		};
	}

	const switchOut = effects.filter(e => e.trigger === 'ON_SWITCH_OUT');
	if (switchOut.length) {
		hooks.onSwitchOut = function (this: any, pokemon: any) {
			const foe = pokemon.side?.foe?.active?.[0] ?? null;
			for (const effect of switchOut) {
				if (matchesCondition(this, pokemon, null, effect.condition, false, foe)) {
					executeSideEffect(this, pokemon, foe, effect);
				}
			}
		};
	}

	const onKo = effects.filter(e => e.trigger === 'ON_KO');
	if (onKo.length) {
		hooks.onSourceAfterFaint = function (this: any, _length: number, target: any, source: any, effect: any) {
			if (effect?.effectType !== 'Move') return;
			for (const rule of onKo) {
				if (matchesCondition(this, source, effect, rule.condition, false, target)) {
					executeSideEffect(this, source, target, rule);
				}
			}
		};
	}

	const onStatDrop = effects.filter(e => e.trigger === 'ON_STAT_DROP');
	if (onStatDrop.length) {
		hooks.onAfterEachBoost = function (this: any, boost: Record<string, number>, target: any, source: any) {
			if (!source || target.isAlly(source)) return;
			let lowered = false;
			for (const v of Object.values(boost)) {
				if (v < 0) {
					lowered = true;
					break;
				}
			}
			if (!lowered) return;
			for (const effect of onStatDrop) {
				if (matchesCondition(this, target, null, effect.condition, false, source)) {
					executeSideEffect(this, target, source, effect);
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
				if (matchesCondition(this, pokemon, null, effect.condition, false, foe)) {
					executeSideEffect(this, pokemon, foe, effect);
				}
			}
		};
	}

	const hpDrop = effects.filter(e => e.trigger === 'ON_HP_DROP' || e.trigger === 'ON_ZERO_PP');
	if (hpDrop.length) {
		hooks.onUpdate = function (this: any, pokemon: any) {
			if (!pokemon?.hp) return;
			const foe = pokemon.side?.foe?.active?.[0] ?? null;
			for (const effect of hpDrop) {
				if (effect.trigger === 'ON_ZERO_PP') {
					const hasZero = pokemon.moveSlots?.some((s: any) => s.pp === 0);
					if (!hasZero) continue;
				}
				if (matchesCondition(this, pokemon, null, effect.condition, false, foe)) {
					executeSideEffect(this, pokemon, foe, effect);
				}
			}
		};
	}

	const onFlinch = effects.filter(e => e.trigger === 'ON_FLINCH');
	if (onFlinch.length) {
		hooks.onFlinch = function (this: any, pokemon: any) {
			const foe = pokemon.side?.foe?.active?.[0] ?? null;
			for (const effect of onFlinch) {
				if (matchesCondition(this, pokemon, null, effect.condition, false, foe)) {
					executeSideEffect(this, pokemon, foe, effect);
				}
			}
		};
	}

	const afterAttack = effects.filter(e => e.trigger === 'ON_AFTER_ATTACK');
	if (afterAttack.length) {
		hooks.onAfterMoveSecondarySelf = function (this: any, source: any, target: any, move: any) {
			if (!source || !move || move.category === 'Status') return;
			const lastDamage = source.lastDamage ?? move.totalDamage ?? 0;
			for (const effect of afterAttack) {
				if (matchesCondition(this, source, move, effect.condition, false, target)) {
					executeSideEffect(this, source, target, effect, lastDamage);
				}
			}
		};
	}

	const trapFoe = effects.filter(e => e.action === 'TRAP_FOE');
	if (trapFoe.length) {
		hooks.onFoeTrapPokemon = function (this: any, pokemon: any) {
			const source = this.effectState?.target;
			if (!source || !pokemon.isAdjacent(source)) return;
			for (const effect of trapFoe) {
				if (matchesCondition(this, source, null, effect.condition, false, pokemon)) {
					pokemon.tryTrap(true);
					return;
				}
			}
		};
		hooks.onFoeMaybeTrapPokemon = function (this: any, pokemon: any, source: any) {
			const trapper = source ?? this.effectState?.target;
			if (!trapper || !pokemon.isAdjacent(trapper)) return;
			for (const effect of trapFoe) {
				if (matchesCondition(this, trapper, null, effect.condition, false, pokemon)) {
					pokemon.maybeTrapped = true;
					return;
				}
			}
		};
	}

	if (effects.some(e => e.action === 'IMMUNE_TO_TRAP')) {
		hooks.onTrapPokemonPriority = -10;
		hooks.onTrapPokemon = function (this: any, pokemon: any) {
			pokemon.trapped = pokemon.maybeTrapped = false;
		};
	}

	if (effects.some(e => e.action === 'DISABLE_STATUS_MOVES')) {
		hooks.onDisableMove = function (this: any, pokemon: any) {
			for (const moveSlot of pokemon.moveSlots) {
				if (this.dex.moves.get(moveSlot.id).category === 'Status') {
					pokemon.disableMove(moveSlot.id);
				}
			}
		};
	}

	if (effects.some(e => e.action === 'IMMUNE_TO_SECONDARY')) {
		hooks.onModifySecondaries = function (this: any, secondaries: any[]) {
			return secondaries.filter(effect => !!effect.self);
		};
	}

	const blockPriority = effects.filter(e => e.action === 'BLOCK_PRIORITY_MOVES');
	if (blockPriority.length) {
		hooks.onFoeTryMove = function (this: any, target: any, source: any, move: any) {
			const holder = this.effectState?.target;
			if (!holder || move.priority <= 0.1) return;
			if (move.target === 'self' || move.target === 'allySide' || move.target === 'allies') return;
			for (const effect of blockPriority) {
				if (matchesCondition(this, holder, move, effect.condition, false, target)) {
					this.attrLastMove('[still]');
					this.add('cant', holder, this.effect, move, `[of] ${source}`);
					return false;
				}
			}
		};
	}

	const typeConversions = effects.filter(e => e.action === 'CHANGE_MOVE_TYPE' && e.effectType);
	if (typeConversions.length) {
		hooks.onModifyType = function (this: any, move: any, pokemon: any, target: any) {
			for (const effect of typeConversions) {
				if (effect.effectType && matchesCondition(this, pokemon, move, effect.condition, false, target)) {
					move.type = effect.effectType;
					if (typeof effect.multiplier === 'number') {
						move.typeChangerBoosted = effect.multiplier;
					}
					return;
				}
			}
		};
	}

	const powerBoosts = effects.filter(
		e => (e.trigger === 'ON_ATTACK' || e.trigger === 'PASSIVE') && e.action === 'MULTIPLY_POWER'
	);
	if (powerBoosts.length || typeConversions.some(e => typeof e.multiplier === 'number')) {
		hooks.onBasePower = function (this: any, basePower: number, source: any, target: any, move: any) {
			let result = basePower;
			if (typeof move?.typeChangerBoosted === 'number') {
				result = this.chainModify(move.typeChangerBoosted);
			}
			for (const effect of powerBoosts) {
				if (typeof effect.multiplier === 'number' &&
					matchesCondition(this, source, move, effect.condition, false, target) &&
					passesChance(this, effect.chance)) {
					result = this.chainModify(effect.multiplier);
					if (effect.consumeItem && typeof source.useItem === 'function') source.useItem();
				}
			}
			return result;
		};
	}

	const defendPowerMods = effects.filter(
		e => e.trigger === 'ON_DEFEND' && e.action === 'MULTIPLY_POWER'
	);
	if (defendPowerMods.length) {
		hooks.onSourceModifyDamage = function (this: any, damage: number, _source: any, target: any, move: any) {
			let result = damage;
			for (const effect of defendPowerMods) {
				if (typeof effect.multiplier === 'number' &&
					matchesCondition(this, target, move, effect.condition, false, target) &&
					passesChance(this, effect.chance)) {
					result = this.chainModify(effect.multiplier);
					if (effect.consumeItem && typeof target.useItem === 'function') target.useItem();
				}
			}
			return result;
		};
	}

	const stabMods = effects.filter(e => e.action === 'MULTIPLY_STAB' && typeof e.multiplier === 'number');
	if (stabMods.length) {
		hooks.onModifySTAB = function (this: any, stab: number, source: any, target: any, move: any) {
			let result = stab;
			for (const effect of stabMods) {
				if (typeof effect.multiplier === 'number' &&
					matchesCondition(this, source, move, effect.condition, false, target)) {
					result = effect.multiplier;
				}
			}
			return result;
		};
	}

	const secondaryMods = effects.filter(
		e => e.action === 'MULTIPLY_SECONDARY_CHANCE' && typeof e.multiplier === 'number'
	);
	const moveMutators = effects.filter(
		e => e.action === 'IGNORE_ABILITY_ON_ATTACK' ||
			e.action === 'IGNORE_SCREENS_ON_ATTACK' ||
			e.action === 'REMOVE_CONTACT_ON_ATTACK'
	);
	if (secondaryMods.length || moveMutators.length) {
		hooks.onModifyMove = function (this: any, move: any, source: any, target: any) {
			for (const effect of moveMutators) {
				if (!matchesCondition(this, source, move, effect.condition, false, target)) continue;
				if (effect.action === 'IGNORE_ABILITY_ON_ATTACK') move.ignoreAbility = true;
				if (effect.action === 'IGNORE_SCREENS_ON_ATTACK') move.infiltrates = true;
				if (effect.action === 'REMOVE_CONTACT_ON_ATTACK' && move.flags) delete move.flags.contact;
			}
			if (!move.secondaries) return;
			for (const effect of secondaryMods) {
				if (typeof effect.multiplier === 'number' &&
					matchesCondition(this, source, move, effect.condition, false, target)) {
					for (const secondary of move.secondaries) {
						if (secondary.chance) secondary.chance *= effect.multiplier;
					}
				}
			}
		};
	}

	const boostChanges = effects.filter(
		e => e.action === 'INVERT_BOOSTS' || (e.action === 'MULTIPLY_BOOSTS' && typeof e.multiplier === 'number')
	);
	if (boostChanges.length) {
		hooks.onChangeBoost = function (this: any, boosts: Record<string, number>, target: any) {
			for (const effect of boostChanges) {
				if (!matchesCondition(this, target, null, effect.condition)) continue;
				for (const stat of Object.keys(boosts)) {
					if (effect.action === 'INVERT_BOOSTS') {
						boosts[stat] *= -1;
					} else if (typeof effect.multiplier === 'number') {
						boosts[stat] = Math.trunc(boosts[stat] * effect.multiplier);
					}
				}
			}
		};
	}

	const preventDrop = effects.filter(e => e.action === 'PREVENT_STAT_DROP');
	if (preventDrop.length) {
		hooks.onTryBoost = function (this: any, boost: Record<string, number>, target: any, source: any) {
			if (source && target === source) return;
			for (const effect of preventDrop) {
				if (!matchesCondition(this, target, null, effect.condition, false, source)) continue;
				for (const stat of Object.keys(boost)) {
					if (boost[stat] < 0 && (!effect.stat || effect.stat === stat)) {
						delete boost[stat];
					}
				}
			}
		};
	}

	if (effects.some(e => e.action === 'IMMUNE_TO_CRIT')) {
		hooks.onCriticalHit = false;
	}

	const priorityMods = effects.filter(
		e => e.action === 'MODIFY_PRIORITY' && typeof e.flatAmount === 'number'
	);
	if (priorityMods.length) {
		hooks.onModifyPriority = function (this: any, priority: number, pokemon: any, target: any, move: any) {
			let result = priority;
			for (const effect of priorityMods) {
				if (typeof effect.flatAmount === 'number' &&
					matchesCondition(this, pokemon, move, effect.condition, false, target)) {
					result += effect.flatAmount;
				}
			}
			return result;
		};
	}

	const attackAccMods = effects.filter(
		e => (e.trigger === 'ON_ATTACK' || e.trigger === 'PASSIVE') && e.action === 'MULTIPLY_ACCURACY'
	);
	if (attackAccMods.length) {
		hooks.onSourceModifyAccuracy = function (this: any, accuracy: number, source: any, target: any, move: any) {
			if (typeof accuracy !== 'number') return accuracy;
			let result = accuracy;
			for (const effect of attackAccMods) {
				if (typeof effect.multiplier === 'number' &&
					matchesCondition(this, source, move, effect.condition, false, target)) {
					result = this.chainModify(effect.multiplier);
				}
			}
			return result;
		};
	}

	const defendAccMods = effects.filter(
		e => e.trigger === 'ON_DEFEND' && e.action === 'MULTIPLY_ACCURACY'
	);
	if (defendAccMods.length) {
		hooks.onModifyAccuracy = function (this: any, accuracy: number, target: any, _source: any, move: any) {
			if (typeof accuracy !== 'number') return accuracy;
			let result = accuracy;
			for (const effect of defendAccMods) {
				if (typeof effect.multiplier === 'number' &&
					matchesCondition(this, target, move, effect.condition, false, target)) {
					result = this.chainModify(effect.multiplier);
				}
			}
			return result;
		};
	}

	const critMods = effects.filter(e => e.action === 'MODIFY_CRIT_RATIO' && typeof e.flatAmount === 'number');
	if (critMods.length) {
		hooks.onModifyCritRatio = function (this: any, critRatio: number, source: any, target: any, move: any) {
			let result = critRatio;
			for (const effect of critMods) {
				if (typeof effect.flatAmount === 'number' &&
					matchesCondition(this, source, move, effect.condition, false, target)) {
					result += effect.flatAmount;
				}
			}
			return result;
		};
	}

	const surviveKo = effects.filter(e => e.action === 'SURVIVE_KO');
	const immuneIndirect = effects.some(e => e.action === 'IMMUNE_TO_INDIRECT_DAMAGE');
	if (surviveKo.length || immuneIndirect) {
		hooks.onDamagePriority = -40;
		hooks.onDamage = function (this: any, damage: number, target: any, _source: any, effect: any) {
			if (immuneIndirect && effect?.effectType !== 'Move') {
				return false;
			}
			if (effect?.effectType !== 'Move' || damage < target.hp) return;
			for (const rule of surviveKo) {
				if (matchesCondition(this, target, effect, rule.condition, false, target) &&
					passesChance(this, rule.chance)) {
					if (rule.consumeItem && typeof target.useItem === 'function') {
						if (!target.useItem()) continue;
					}
					return target.hp - 1;
				}
			}
		};
	}

	const selfStatMods = effects.filter(
		e => e.action === 'MULTIPLY_STAT' && e.stat && e.multiplier && e.target !== 'FOE'
	);
	const foeStatMods = effects.filter(
		e => e.action === 'MULTIPLY_STAT' && e.stat && e.multiplier && e.target === 'FOE'
	);
	const statHookNames: Record<string, [string, string]> = {
		atk: ['onModifyAtk', 'onAnyModifyAtk'],
		def: ['onModifyDef', 'onAnyModifyDef'],
		spa: ['onModifySpA', 'onAnyModifySpA'],
		spd: ['onModifySpD', 'onAnyModifySpD'],
		spe: ['onModifySpe', 'onAnyModifySpe'],
	};
	for (const [statKey, [selfHook, anyHook]] of Object.entries(statHookNames)) {
		const selfMatching = selfStatMods.filter(e => e.stat === statKey);
		if (selfMatching.length) {
			hooks[selfHook] = function (this: any, statValue: number, pokemon: any, _target: any, move: any) {
				let modified = statValue;
				for (const effect of selfMatching) {
					if (typeof effect.multiplier === 'number' &&
						matchesCondition(this, pokemon, move, effect.condition)) {
						modified = this.chainModify(effect.multiplier);
					}
				}
				return modified;
			};
		}
		const foeMatching = foeStatMods.filter(e => e.stat === statKey);
		if (foeMatching.length) {
			hooks[anyHook] = function (this: any, statValue: number, pokemon: any) {
				const holder = this.effectState?.target;
				if (!holder || pokemon === holder) return statValue;
				let modified = statValue;
				for (const effect of foeMatching) {
					if (typeof effect.multiplier === 'number' &&
						matchesCondition(this, holder, null, effect.condition, false, pokemon)) {
						modified = this.chainModify(effect.multiplier);
					}
				}
				return modified;
			};
		}
	}

	const moveImmunities = effects.filter(
		e => (e.trigger === 'ON_DEFEND' || e.trigger === 'PASSIVE') &&
			(e.action === 'IMMUNE_TO_TYPE' || e.action === 'IMMUNE_TO_MOVE' ||
				e.action === 'IMMUNE_AND_HEAL' || e.action === 'ONLY_SUPER_EFFECTIVE_HITS')
	);
	if (moveImmunities.length) {
		hooks.onTryHit = function (this: any, target: any, source: any, move: any) {
			if (target === source) return;
			for (const effect of moveImmunities) {
				if (effect.action === 'ONLY_SUPER_EFFECTIVE_HITS') {
					if (move.category !== 'Status' && move.id !== 'struggle' &&
						this.dex.getEffectiveness(move.type, target) <= 0) {
						return null;
					}
					continue;
				}
				if (matchesCondition(this, target, move, effect.condition, false, target)) {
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
		e => (e.trigger === 'ON_CONTACT' || e.trigger === 'ON_DEFEND' || e.trigger === 'ON_FAINT') &&
			e.action !== 'IMMUNE_TO_TYPE' && e.action !== 'IMMUNE_TO_MOVE' &&
			e.action !== 'IMMUNE_AND_HEAL' && e.action !== 'ONLY_SUPER_EFFECTIVE_HITS' &&
			e.action !== 'MULTIPLY_POWER' && e.action !== 'MULTIPLY_STAT' &&
			e.action !== 'MULTIPLY_ACCURACY' && e.action !== 'SURVIVE_KO' &&
			e.action !== 'BLOCK_PRIORITY_MOVES'
	);
	if (onHitEffects.length) {
		hooks.onDamagingHit = function (this: any, damage: number, target: any, source: any, move: any) {
			for (const effect of onHitEffects) {
				if (effect.trigger === 'ON_FAINT' && target.hp > 0) continue;
				const requireContact = effect.trigger === 'ON_CONTACT';
				if (matchesCondition(this, target, move, effect.condition, requireContact, target)) {
					executeSideEffect(this, target, source, effect, damage);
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

	const volatileImmunities = effects.filter(e => e.action === 'IMMUNE_TO_VOLATILE' && e.effectVolatile);
	if (volatileImmunities.length) {
		hooks.onTryAddVolatile = function (this: any, status: any, target: any) {
			for (const effect of volatileImmunities) {
				if (status?.id === toID(effect.effectVolatile) &&
					matchesCondition(this, target, null, effect.condition)) {
					if (effect.consumeItem && typeof target.useItem === 'function') target.useItem();
					return null;
				}
			}
		};
	}

	return hooks;
}

export interface DynamicPowerSpec {
	mode:
		'DOUBLE_IF_USER_STATUS' | 'DOUBLE_IF_TARGET_STATUS' | 'DOUBLE_IF_TARGET_POISONED' |
		'DOUBLE_IF_TARGET_BELOW_HALF_HP' | 'DOUBLE_IF_NO_ITEM' | 'BOOST_IF_TARGET_HAS_ITEM' |
		'BOOST_IF_SUPER_EFFECTIVE' | 'SCALE_BY_USER_HP' | 'SCALE_BY_TARGET_HP' |
		'SCALE_BY_TARGET_WEIGHT' | 'SCALE_BY_WEIGHT_RATIO' | 'SCALE_BY_USER_BOOSTS';
	multiplier?: number;
}

export interface MoveMechanicsSpec {
	dynamicPower?: DynamicPowerSpec;
	dynamicDamage?: 'HALF_TARGET_HP' | 'MATCH_USER_HP' | 'USER_HP_SACRIFICE';
	removesItem?: boolean;
	breaksScreens?: boolean;
	clearsHazards?: boolean;
	clearsTerrain?: boolean;
	resetsBoosts?: boolean;
}

const HAZARD_IDS = ['spikes', 'toxicspikes', 'stealthrock', 'stickyweb'];
const SCREEN_IDS = ['reflect', 'lightscreen', 'auroraveil'];

export function compileMoveMechanics(spec: MoveMechanicsSpec): Record<string, any> {
	const hooks: Record<string, any> = {};

	if (spec.dynamicPower) {
		const { mode, multiplier } = spec.dynamicPower;
		hooks.basePowerCallback = function (this: any, pokemon: any, target: any, move: any) {
			const bp: number = move.basePower || 0;
			switch (mode) {
			case 'DOUBLE_IF_USER_STATUS': {
				const mult = multiplier ?? 2;
				return pokemon.status && pokemon.status !== 'slp' ? Math.floor(bp * mult) : bp;
			}
			case 'DOUBLE_IF_TARGET_STATUS': {
				const mult = multiplier ?? 2;
				return target?.status ? Math.floor(bp * mult) : bp;
			}
			case 'DOUBLE_IF_TARGET_POISONED': {
				const mult = multiplier ?? 2;
				return (target?.status === 'psn' || target?.status === 'tox') ? Math.floor(bp * mult) : bp;
			}
			case 'DOUBLE_IF_TARGET_BELOW_HALF_HP': {
				const mult = multiplier ?? 2;
				return target && target.hp * 2 <= target.maxhp ? Math.floor(bp * mult) : bp;
			}
			case 'DOUBLE_IF_NO_ITEM': {
				const mult = multiplier ?? 2;
				return !pokemon.item ? Math.floor(bp * mult) : bp;
			}
			case 'BOOST_IF_TARGET_HAS_ITEM': {
				const mult = multiplier ?? 1.5;
				const item = target?.getItem?.();
				return item?.id && this.singleEvent('TakeItem', item, target.itemState, target, target, move, item) !== false ?
					Math.floor(bp * mult) :
					bp;
			}
			case 'BOOST_IF_SUPER_EFFECTIVE': {
				const mult = multiplier ?? (5461 / 4096);
				return target && this.dex.getEffectiveness(move.type, target) > 0 ? Math.floor(bp * mult) : bp;
			}
			case 'SCALE_BY_USER_HP':
				return Math.max(1, Math.floor((bp * pokemon.hp) / pokemon.maxhp));
			case 'SCALE_BY_TARGET_HP':
				return target ? Math.max(1, Math.floor((bp * target.hp) / target.maxhp)) : bp;
			case 'SCALE_BY_TARGET_WEIGHT': {
				const w = target?.getWeight?.() ?? 0;
				if (w >= 2000) return 120;
				if (w >= 1000) return 100;
				if (w >= 500) return 80;
				if (w >= 250) return 60;
				if (w >= 100) return 40;
				return 20;
			}
			case 'SCALE_BY_WEIGHT_RATIO': {
				const ratio = (pokemon.getWeight?.() ?? 1) / Math.max(1, target?.getWeight?.() ?? 1);
				if (ratio >= 5) return 120;
				if (ratio >= 4) return 100;
				if (ratio >= 3) return 80;
				if (ratio >= 2) return 60;
				return 40;
			}
			case 'SCALE_BY_USER_BOOSTS': {
				let totalBoosts = 0;
				for (const val of Object.values(pokemon.boosts || {})) {
					if (typeof val === 'number' && val > 0) totalBoosts += val;
				}
				return bp + 20 * totalBoosts;
			}
			default:
				return bp;
			}
		};
	}

	if (spec.dynamicDamage) {
		const mode = spec.dynamicDamage;
		hooks.damageCallback = function (this: any, pokemon: any, target: any) {
			switch (mode) {
			case 'HALF_TARGET_HP':
				return this.clampIntRange(Math.floor(target.hp / 2), 1);
			case 'MATCH_USER_HP':
				return target.hp > pokemon.hp ? target.hp - pokemon.hp : false;
			case 'USER_HP_SACRIFICE': {
				const dmg = pokemon.hp;
				pokemon.faint();
				return dmg;
			}
			default:
				return false;
			}
		};
	}

	if (spec.breaksScreens) {
		hooks.onTryHit = function (this: any, pokemon: any) {
			for (const screen of SCREEN_IDS) {
				pokemon.side.removeSideCondition(screen);
			}
		};
	}

	if (spec.removesItem || spec.clearsHazards || spec.clearsTerrain || spec.resetsBoosts) {
		hooks.onAfterHit = function (this: any, target: any, source: any, move: any) {
			if (spec.removesItem && source.hp && target?.hp) {
				const item = target.takeItem(source);
				if (item) {
					this.add('-enditem', target, item.name, '[from] move: ' + move.name, '[of] ' + source);
				}
			}
			if (spec.clearsHazards) {
				for (const hazard of HAZARD_IDS) {
					source.side.removeSideCondition(hazard);
					if (move.category === 'Status' && target?.side) {
						target.side.removeSideCondition(hazard);
					}
				}
			}
			if (spec.clearsTerrain && this.field.terrain) {
				this.field.clearTerrain();
			}
			if (spec.resetsBoosts) {
				if (move.target === 'all') {
					this.clearAllBoosts();
				} else if (target) {
					target.clearBoosts();
				}
			}
		};
	}

	return hooks;
}
