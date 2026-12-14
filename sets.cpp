// Sets and Venn regions in C++, the same modes and the same parsing as lib.js.
// Members are plain strings compared exactly; nothing here evaluates a typed expression.
#include <algorithm>
#include <cmath>
#include <cstddef>
#include <iostream>
#include <sstream>
#include <stdexcept>
#include <string>
#include <vector>

namespace {

using Set = std::vector<std::string>;

struct InputError : std::runtime_error {
    explicit InputError(const std::string& code) : std::runtime_error(code) {}
};

bool contains(const Set& set, const std::string& member) {
    return std::find(set.begin(), set.end(), member) != set.end();
}

Set parseSet(const std::string& text) {
    std::string cleaned;
    for (char c : text) {
        if (c == '{' || c == '}') cleaned += ' ';
        else cleaned += c;
    }
    Set out;
    std::string current;
    auto flush = [&out, &current]() {
        std::string member = current;
        while (!member.empty() && std::isspace(static_cast<unsigned char>(member.front()))) member.erase(member.begin());
        while (!member.empty() && std::isspace(static_cast<unsigned char>(member.back()))) member.pop_back();
        if (!member.empty() && !contains(out, member)) out.push_back(member);
        current.clear();
    };
    for (std::size_t i = 0; i < cleaned.size(); ++i) {
        const char c = cleaned[i];
        if (c == ',' || c == ';') { flush(); continue; }
        if (c == ' ' && i + 1 < cleaned.size() && cleaned[i + 1] == ' ') { flush(); continue; }
        current += c;
    }
    flush();
    return out;
}

Set setUnion(const Set& a, const Set& b) {
    Set out = a;
    for (const std::string& member : b) if (!contains(out, member)) out.push_back(member);
    return out;
}

Set setInter(const Set& a, const Set& b) {
    Set out;
    for (const std::string& member : a) if (contains(b, member)) out.push_back(member);
    return out;
}

Set setDiff(const Set& a, const Set& b) {
    Set out;
    for (const std::string& member : a) if (!contains(b, member)) out.push_back(member);
    return out;
}

Set setSym(const Set& a, const Set& b) {
    return setUnion(setDiff(a, b), setDiff(b, a));
}

bool isSubset(const Set& a, const Set& b) {
    for (const std::string& member : a) if (!contains(b, member)) return false;
    return true;
}

struct Regions2 {
    Set aOnly, both, bOnly, neither;
    bool hasUniversal = false;
    std::size_t total = 0, universalSize = 0;
};

Regions2 venn2(const Set& a, const Set& b, const Set& universal) {
    Regions2 out;
    out.both = setInter(a, b);
    out.aOnly = setDiff(a, b);
    out.bOnly = setDiff(b, a);
    out.hasUniversal = !universal.empty();
    if (out.hasUniversal) {
        out.neither = setDiff(universal, setUnion(a, b));
        out.total = out.aOnly.size() + out.both.size() + out.bOnly.size() + out.neither.size();
        out.universalSize = universal.size();
    }
    return out;
}

struct Regions3 {
    Set abc, ab, ac, bc, aOnly, bOnly, cOnly, neither;
    bool hasUniversal = false;
    std::size_t inside = 0, total = 0, universalSize = 0;
};

Regions3 venn3(const Set& a, const Set& b, const Set& c, const Set& universal) {
    Regions3 out;
    out.abc = setInter(setInter(a, b), c);
    out.ab = setDiff(setInter(a, b), c);
    out.ac = setDiff(setInter(a, c), b);
    out.bc = setDiff(setInter(b, c), a);
    out.aOnly = setDiff(setDiff(a, b), c);
    out.bOnly = setDiff(setDiff(b, a), c);
    out.cOnly = setDiff(setDiff(c, a), b);
    out.inside = out.abc.size() + out.ab.size() + out.ac.size() + out.bc.size()
        + out.aOnly.size() + out.bOnly.size() + out.cOnly.size();
    out.hasUniversal = !universal.empty();
    if (out.hasUniversal) {
        out.neither = setDiff(universal, setUnion(setUnion(a, b), c));
        out.total = out.inside + out.neither.size();
        out.universalSize = universal.size();
    }
    return out;
}

struct Result {
    bool isSet = false;
    Set members;
    std::vector<long> numbers;
};

Result calculate(const std::string& mode, const std::vector<std::string>& args) {
    std::vector<Set> sets;
    for (const std::string& argument : args) sets.push_back(parseSet(argument));
    Result result;
    if (mode == "union" || mode == "inter" || mode == "diff" || mode == "sym") {
        if (sets.size() != 2) throw InputError("INVALID_INPUT");
        result.isSet = true;
        if (mode == "union") result.members = setUnion(sets[0], sets[1]);
        else if (mode == "inter") result.members = setInter(sets[0], sets[1]);
        else if (mode == "diff") result.members = setDiff(sets[0], sets[1]);
        else result.members = setSym(sets[0], sets[1]);
        return result;
    }
    if (mode == "count2") {
        if (sets.size() < 2 || sets.size() > 3) throw InputError("INVALID_INPUT");
        const Regions2 regions = venn2(sets[0], sets[1], sets.size() > 2 ? sets[2] : Set{});
        result.numbers = {static_cast<long>(regions.aOnly.size()), static_cast<long>(regions.both.size()),
                          static_cast<long>(regions.bOnly.size()),
                          static_cast<long>(setUnion(sets[0], sets[1]).size())};
        if (regions.hasUniversal) {
            result.numbers.push_back(static_cast<long>(regions.neither.size()));
            result.numbers.push_back(static_cast<long>(regions.total));
            result.numbers.push_back(static_cast<long>(regions.universalSize));
        }
        return result;
    }
    if (mode == "count3") {
        if (sets.size() < 3 || sets.size() > 4) throw InputError("INVALID_INPUT");
        const Regions3 regions = venn3(sets[0], sets[1], sets[2], sets.size() > 3 ? sets[3] : Set{});
        result.numbers = {static_cast<long>(regions.aOnly.size()), static_cast<long>(regions.bOnly.size()),
                          static_cast<long>(regions.cOnly.size()), static_cast<long>(regions.ab.size()),
                          static_cast<long>(regions.ac.size()), static_cast<long>(regions.bc.size()),
                          static_cast<long>(regions.abc.size())};
        if (regions.hasUniversal) {
            result.numbers.push_back(static_cast<long>(regions.neither.size()));
            result.numbers.push_back(static_cast<long>(regions.total));
            result.numbers.push_back(static_cast<long>(regions.universalSize));
        }
        return result;
    }
    if (mode == "rel") {
        if (sets.size() != 2) throw InputError("INVALID_INPUT");
        const Set& a = sets[0];
        const Set& b = sets[1];
        result.numbers = {isSubset(a, b) ? 1 : 0, (isSubset(a, b) && isSubset(b, a)) ? 1 : 0,
                          setInter(a, b).empty() ? 1 : 0,
                          static_cast<long>(setUnion(a, b).size()),
                          static_cast<long>(setInter(a, b).size()),
                          static_cast<long>(setSym(a, b).size())};
        return result;
    }
    if (mode == "power") {
        if (sets.size() != 1) throw InputError("INVALID_INPUT");
        const long n = static_cast<long>(sets[0].size());
        result.numbers = {n, static_cast<long>(std::pow(2.0, static_cast<double>(n)))};
        return result;
    }
    throw InputError("UNKNOWN_MODE");
}

}  // namespace

int main() {
    std::string line;
    while (std::getline(std::cin, line)) {
        std::istringstream stream(line);
        std::string mode;
        if (!(stream >> mode)) continue;
        std::vector<std::string> args;
        std::string token;
        while (stream >> token) {
            if (token == "-" || token == "{}") args.push_back("");
            else args.push_back(token);
        }
        try {
            const Result result = calculate(mode, args);
            std::cout << "OK";
            if (result.isSet) {
                if (result.members.empty()) {
                    std::cout << " {}";
                } else {
                    for (std::size_t i = 0; i < result.members.size(); ++i) {
                        std::cout << (i ? "," : " ") << result.members[i];
                    }
                }
            } else {
                for (long value : result.numbers) std::cout << ' ' << value;
            }
            std::cout << '\n';
        } catch (const InputError& error) {
            std::cout << "ERROR " << error.what() << '\n';
        }
    }
    return 0;
}
