"""Sets and Venn regions in Python, the same modes and the same parsing as lib.js.

Members are plain strings compared exactly. Nothing here evaluates a typed expression:
a set is split on commas, semicolons or runs of spaces, with braces allowed.
"""
import re
import sys


def parse_set(text):
    cleaned = re.sub(r'[{}]', ' ', str(text if text is not None else '')).strip()
    if cleaned == '':
        return []
    out = []
    for part in re.split(r'[,;]+|\s{2,}', cleaned):
        member = part.strip()
        if member == '' or member in out:
            continue
        out.append(member)
    return out


def union(a, b):
    out = list(a)
    for member in b:
        if member not in out:
            out.append(member)
    return out


def inter(a, b):
    return [member for member in a if member in b]


def diff(a, b):
    return [member for member in a if member not in b]


def sym(a, b):
    return union(diff(a, b), diff(b, a))


def venn2(a, b, universal):
    both = inter(a, b)
    a_only = diff(a, b)
    b_only = diff(b, a)
    out = {'a_only': a_only, 'both': both, 'b_only': b_only, 'has_universal': bool(universal)}
    if universal:
        out['neither'] = diff(universal, union(a, b))
        out['total'] = len(a_only) + len(both) + len(b_only) + len(out['neither'])
        out['universal_size'] = len(universal)
    return out


def venn3(a, b, c, universal):
    abc = inter(inter(a, b), c)
    ab = diff(inter(a, b), c)
    ac = diff(inter(a, c), b)
    bc = diff(inter(b, c), a)
    a_only = diff(diff(a, b), c)
    b_only = diff(diff(b, a), c)
    c_only = diff(diff(c, a), b)
    out = {'abc': abc, 'ab': ab, 'ac': ac, 'bc': bc, 'a_only': a_only,
           'b_only': b_only, 'c_only': c_only, 'has_universal': bool(universal)}
    out['inside'] = len(abc) + len(ab) + len(ac) + len(bc) + len(a_only) + len(b_only) + len(c_only)
    if universal:
        out['neither'] = diff(universal, union(union(a, b), c))
        out['total'] = out['inside'] + len(out['neither'])
        out['universal_size'] = len(universal)
    return out


def is_subset(a, b):
    return all(member in b for member in a)


def calculate(mode, args):
    sets = [parse_set(argument) for argument in args]
    if mode in ('union', 'inter', 'diff', 'sym'):
        if len(sets) != 2:
            raise ValueError('INVALID_INPUT')
        return {'members': {'union': union, 'inter': inter, 'diff': diff, 'sym': sym}[mode](sets[0], sets[1])}
    if mode == 'count2':
        if len(sets) < 2 or len(sets) > 3:
            raise ValueError('INVALID_INPUT')
        regions = venn2(sets[0], sets[1], sets[2] if len(sets) > 2 else [])
        values = [len(regions['a_only']), len(regions['both']), len(regions['b_only']),
                  len(union(sets[0], sets[1]))]
        if regions['has_universal']:
            values += [len(regions['neither']), regions['total'], regions['universal_size']]
        return {'numbers': values}
    if mode == 'count3':
        if len(sets) < 3 or len(sets) > 4:
            raise ValueError('INVALID_INPUT')
        regions = venn3(sets[0], sets[1], sets[2], sets[3] if len(sets) > 3 else [])
        values = [len(regions['a_only']), len(regions['b_only']), len(regions['c_only']),
                  len(regions['ab']), len(regions['ac']), len(regions['bc']), len(regions['abc'])]
        if regions['has_universal']:
            values += [len(regions['neither']), regions['total'], regions['universal_size']]
        return {'numbers': values}
    if mode == 'rel':
        if len(sets) != 2:
            raise ValueError('INVALID_INPUT')
        a, b = sets
        return {'numbers': [1 if is_subset(a, b) else 0, 1 if is_subset(a, b) and is_subset(b, a) else 0,
                            1 if not inter(a, b) else 0, len(union(a, b)), len(inter(a, b)), len(sym(a, b))]}
    if mode == 'power':
        if len(sets) != 1:
            raise ValueError('INVALID_INPUT')
        return {'numbers': [len(sets[0]), 2 ** len(sets[0])]}
    raise ValueError('UNKNOWN_MODE')


def main(lines):
    for line in lines:
        parts = line.split()
        if not parts:
            continue
        mode, tokens = parts[0], ['' if token in ('-', '{}') else token for token in parts[1:]]
        try:
            result = calculate(mode, tokens)
            if 'members' in result:
                members = result['members']
                print('OK', ','.join(members) if members else '{}')
            else:
                print('OK', *[str(value) for value in result['numbers']])
        except ValueError as error:
            print('ERROR', error.args[0])


if __name__ == '__main__':
    main(sys.stdin.read().splitlines())
