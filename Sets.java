// Sets and Venn regions in Java, the same modes and the same parsing as lib.js.
// Members are plain strings compared exactly; nothing here evaluates a typed expression.
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.List;

public final class Sets {

    private static final class InputError extends Exception {
        InputError(String code) {
            super(code);
        }
    }

    private static boolean contains(List<String> set, String member) {
        return set.contains(member);
    }

    private static List<String> parseSet(String text) {
        String cleaned = (text == null ? "" : text).replace("{", " ").replace("}", " ");
        List<String> out = new ArrayList<>();
        StringBuilder current = new StringBuilder();
        for (int i = 0; i < cleaned.length(); i++) {
            char c = cleaned.charAt(i);
            if (c == ',' || c == ';') {
                flush(out, current);
                continue;
            }
            if (c == ' ' && i + 1 < cleaned.length() && cleaned.charAt(i + 1) == ' ') {
                flush(out, current);
                continue;
            }
            current.append(c);
        }
        flush(out, current);
        return out;
    }

    private static void flush(List<String> out, StringBuilder current) {
        String member = current.toString().trim();
        if (!member.isEmpty() && !contains(out, member)) {
            out.add(member);
        }
        current.setLength(0);
    }

    private static List<String> union(List<String> a, List<String> b) {
        List<String> out = new ArrayList<>(a);
        for (String member : b) {
            if (!contains(out, member)) {
                out.add(member);
            }
        }
        return out;
    }

    private static List<String> inter(List<String> a, List<String> b) {
        List<String> out = new ArrayList<>();
        for (String member : a) {
            if (contains(b, member)) {
                out.add(member);
            }
        }
        return out;
    }

    private static List<String> diff(List<String> a, List<String> b) {
        List<String> out = new ArrayList<>();
        for (String member : a) {
            if (!contains(b, member)) {
                out.add(member);
            }
        }
        return out;
    }

    private static List<String> sym(List<String> a, List<String> b) {
        return union(diff(a, b), diff(b, a));
    }

    private static boolean isSubset(List<String> a, List<String> b) {
        for (String member : a) {
            if (!contains(b, member)) {
                return false;
            }
        }
        return true;
    }

    private static long[] count2(List<String> a, List<String> b, List<String> universal) {
        List<String> both = inter(a, b);
        List<String> aOnly = diff(a, b);
        List<String> bOnly = diff(b, a);
        boolean hasUniversal = !universal.isEmpty();
        if (!hasUniversal) {
            return new long[] {aOnly.size(), both.size(), bOnly.size(), union(a, b).size()};
        }
        List<String> neither = diff(universal, union(a, b));
        long total = aOnly.size() + both.size() + bOnly.size() + neither.size();
        return new long[] {aOnly.size(), both.size(), bOnly.size(), union(a, b).size(),
            neither.size(), total, universal.size()};
    }

    private static long[] count3(List<String> a, List<String> b, List<String> c, List<String> universal) {
        List<String> abc = inter(inter(a, b), c);
        List<String> ab = diff(inter(a, b), c);
        List<String> ac = diff(inter(a, c), b);
        List<String> bc = diff(inter(b, c), a);
        List<String> aOnly = diff(diff(a, b), c);
        List<String> bOnly = diff(diff(b, a), c);
        List<String> cOnly = diff(diff(c, a), b);
        long inside = abc.size() + ab.size() + ac.size() + bc.size() + aOnly.size() + bOnly.size() + cOnly.size();
        if (universal.isEmpty()) {
            return new long[] {aOnly.size(), bOnly.size(), cOnly.size(), ab.size(), ac.size(), bc.size(), abc.size()};
        }
        List<String> neither = diff(universal, union(union(a, b), c));
        return new long[] {aOnly.size(), bOnly.size(), cOnly.size(), ab.size(), ac.size(), bc.size(), abc.size(),
            neither.size(), inside + neither.size(), universal.size()};
    }

    private static String join(List<String> members) {
        if (members.isEmpty()) {
            return "{}";
        }
        return String.join(",", members);
    }

    public static void main(String[] args) throws IOException {
        BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder output = new StringBuilder();
        String line;
        while ((line = reader.readLine()) != null) {
            String trimmed = line.trim();
            if (trimmed.isEmpty()) {
                continue;
            }
            String[] parts = trimmed.split("\\s+");
            String mode = parts[0];
            List<List<String>> sets = new ArrayList<>();
            for (int i = 1; i < parts.length; i++) {
                String token = parts[i];
                sets.add(parseSet(token.equals("-") || token.equals("{}") ? "" : token));
            }
            try {
                if (mode.equals("union") || mode.equals("inter") || mode.equals("diff") || mode.equals("sym")) {
                    if (sets.size() != 2) {
                        throw new InputError("INVALID_INPUT");
                    }
                    List<String> result;
                    if (mode.equals("union")) {
                        result = union(sets.get(0), sets.get(1));
                    } else if (mode.equals("inter")) {
                        result = inter(sets.get(0), sets.get(1));
                    } else if (mode.equals("diff")) {
                        result = diff(sets.get(0), sets.get(1));
                    } else {
                        result = sym(sets.get(0), sets.get(1));
                    }
                    output.append("OK ").append(join(result)).append('\n');
                    continue;
                }
                long[] numbers;
                if (mode.equals("count2")) {
                    if (sets.size() < 2 || sets.size() > 3) {
                        throw new InputError("INVALID_INPUT");
                    }
                    numbers = count2(sets.get(0), sets.get(1),
                            sets.size() > 2 ? sets.get(2) : new ArrayList<>());
                } else if (mode.equals("count3")) {
                    if (sets.size() < 3 || sets.size() > 4) {
                        throw new InputError("INVALID_INPUT");
                    }
                    numbers = count3(sets.get(0), sets.get(1), sets.get(2),
                            sets.size() > 3 ? sets.get(3) : new ArrayList<>());
                } else if (mode.equals("rel")) {
                    if (sets.size() != 2) {
                        throw new InputError("INVALID_INPUT");
                    }
                    List<String> a = sets.get(0);
                    List<String> b = sets.get(1);
                    numbers = new long[] {
                        isSubset(a, b) ? 1 : 0,
                        (isSubset(a, b) && isSubset(b, a)) ? 1 : 0,
                        inter(a, b).isEmpty() ? 1 : 0,
                        union(a, b).size(), inter(a, b).size(), sym(a, b).size()};
                } else if (mode.equals("power")) {
                    if (sets.size() != 1) {
                        throw new InputError("INVALID_INPUT");
                    }
                    long n = sets.get(0).size();
                    numbers = new long[] {n, (long) Math.pow(2.0, (double) n)};
                } else {
                    throw new InputError("UNKNOWN_MODE");
                }
                output.append("OK");
                for (long value : numbers) {
                    output.append(' ').append(value);
                }
                output.append('\n');
            } catch (InputError error) {
                output.append("ERROR ").append(error.getMessage()).append('\n');
            }
        }
        System.out.print(output);
    }
}
